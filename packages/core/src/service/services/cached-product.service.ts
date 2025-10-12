import { Injectable } from '@nestjs/common';
import { ID, PaginatedList } from '@vendure/common/lib/shared-types';

import { RequestContext } from '../../api/common/request-context';
import { RelationPaths } from '../../api/decorators/relations.decorator';
import { ListQueryOptions } from '../../common/types/common-types';
import { Translated } from '../../common/types/locale-types';
import { Product } from '../../entity/product/product.entity';
import { CacheAsideConsistencyService } from '../../plugin/redis-cache-plugin/cache-aside-consistency.service';

import { ProductService } from './product.service';

/**
 * @description
 * Cached wrapper around ProductService implementing cache-aside pattern.
 * Provides high-performance product queries with Redis caching and PostgreSQL fallback.
 *
 * This service demonstrates:
 * - Cache-aside pattern for read operations
 * - Write-through pattern for updates
 * - Tag-based cache invalidation
 * - Microservices data consistency
 *
 * @docsCategory services
 */
@Injectable()
export class CachedProductService {
    private readonly PRODUCT_CACHE_TTL = 1800000; // 30 minutes
    private readonly PRODUCT_LIST_CACHE_TTL = 600000; // 10 minutes

    constructor(
        private productService: ProductService,
        private cacheConsistencyService: CacheAsideConsistencyService,
    ) {}

    /**
     * @description
     * Get a product by ID with caching. Implements cache-aside pattern.
     */
    async findOne(
        ctx: RequestContext,
        productId: ID,
        relations?: RelationPaths<Product>,
    ): Promise<Translated<Product> | undefined> {
        const cacheKey = `product:${productId}:${ctx.channelId}`;

        return this.cacheConsistencyService.getWithFallback(
            ctx,
            cacheKey,
            async () => {
                return (await this.productService.findOne(ctx, productId, relations)) as any;
            },
            {
                ttl: this.PRODUCT_CACHE_TTL,
                tags: ['products', `product:${productId}`],
            },
        );
    }

    /**
     * @description
     * Get a product by slug with caching.
     */
    async findOneBySlug(
        ctx: RequestContext,
        slug: string,
        relations?: RelationPaths<Product>,
    ): Promise<Translated<Product> | undefined> {
        const cacheKey = `product:slug:${slug}:${ctx.channelId}`;

        return this.cacheConsistencyService.getWithFallback(
            ctx,
            cacheKey,
            async () => {
                return (await this.productService.findOneBySlug(ctx, slug, relations)) as any;
            },
            {
                ttl: this.PRODUCT_CACHE_TTL,
                tags: ['products', `product:slug:${slug}`],
            },
        );
    }

    /**
     * @description
     * Get paginated list of products with caching.
     */
    async findAll(
        ctx: RequestContext,
        options?: ListQueryOptions<Product>,
        relations?: RelationPaths<Product>,
    ): Promise<PaginatedList<Translated<Product>>> {
        const cacheKey = `products:list:${ctx.channelId}:${JSON.stringify(options || {})}`;

        return this.cacheConsistencyService.getWithFallback(
            ctx,
            cacheKey,
            async () => {
                return (await this.productService.findAll(ctx, options, relations)) as any;
            },
            {
                ttl: this.PRODUCT_LIST_CACHE_TTL,
                tags: ['products', 'products:list'],
            },
        );
    }

    /**
     * @description
     * Update a product and maintain cache consistency.
     * Implements write-through pattern to ensure data consistency.
     */
    async update(
        ctx: RequestContext,
        input: any,
    ): Promise<Translated<Product>> {
        const product = await this.productService.update(ctx, input);

        // Invalidate related cache entries
        await this.invalidateProductCache(ctx, input.id);

        return product;
    }

    /**
     * @description
     * Delete a product and invalidate cache.
     */
    async softDelete(ctx: RequestContext, productId: ID): Promise<void> {
        await this.productService.softDelete(ctx, productId);
        await this.invalidateProductCache(ctx, productId);
    }

    /**
     * @description
     * Invalidate all cache entries related to a product.
     * This ensures cache consistency across the system.
     */
    private async invalidateProductCache(ctx: RequestContext, productId: ID): Promise<void> {
        // Invalidate by tags - this will clear all related cache entries
        await this.cacheConsistencyService.invalidateByTags([
            'products',
            `product:${productId}`,
            'products:list',
        ]);
    }

    /**
     * @description
     * Warm up cache with frequently accessed products.
     * Call this during application startup or scheduled maintenance.
     */
    async warmUpCache(ctx: RequestContext, productIds: ID[]): Promise<void> {
        const entries = await Promise.all(
            productIds.map(async id => {
                const product = await this.productService.findOne(ctx, id);
                return {
                    key: `product:${id}:${ctx.channelId}`,
                    value: product as any,
                    options: {
                        ttl: this.PRODUCT_CACHE_TTL,
                        tags: ['products', `product:${id}`],
                    },
                };
            }),
        );

        await this.cacheConsistencyService.warmUp(entries.filter(e => e.value !== undefined));
    }
}


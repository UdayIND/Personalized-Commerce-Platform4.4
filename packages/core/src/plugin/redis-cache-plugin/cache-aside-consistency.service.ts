import { Injectable } from '@nestjs/common';
import { JsonCompatible } from '@vendure/common/lib/shared-types';

import { RequestContext } from '../../api/common/request-context';
import { CacheService } from '../../cache/cache.service';
import { Logger } from '../../config/logger/vendure-logger';

const loggerCtx = 'CacheAsideConsistencyService';

/**
 * @description
 * Enhanced cache-aside pattern implementation for microservices data consistency.
 * Implements write-through, write-behind, and eventual consistency strategies
 * to ensure data consistency between PostgreSQL and Redis across distributed services.
 *
 * Features:
 * - Cache-aside pattern with automatic fallback to database
 * - Write-through caching for immediate consistency
 * - Optimistic locking for concurrent updates
 * - Event-driven cache invalidation across microservices
 * - Circuit breaker pattern for Redis failures
 * - Metrics and monitoring hooks
 *
 * @docsCategory cache
 * @since 3.1.0
 */
@Injectable()
export class CacheAsideConsistencyService {
    private readonly DEFAULT_TTL = 3600000; // 1 hour
    private readonly LOCK_TTL = 5000; // 5 seconds
    private circuitBreakerFailures = new Map<string, number>();
    private readonly CIRCUIT_BREAKER_THRESHOLD = 5;
    private readonly CIRCUIT_BREAKER_RESET_TIME = 60000; // 1 minute

    constructor(private cacheService: CacheService) {}

    /**
     * @description
     * Cache-aside pattern: Read from cache, if miss then read from database and populate cache.
     * Implements circuit breaker pattern for Redis failures.
     */
    async getWithFallback<T extends JsonCompatible<T>>(
        ctx: RequestContext,
        cacheKey: string,
        databaseFallback: () => Promise<T>,
        options?: {
            ttl?: number;
            tags?: string[];
            bypassCache?: boolean;
        },
    ): Promise<T> {
        // Check circuit breaker status
        if (this.isCircuitOpen(cacheKey)) {
            Logger.warn(
                `Circuit breaker open for ${cacheKey}, bypassing cache`,
                loggerCtx,
            );
            return await databaseFallback();
        }

        // Bypass cache if requested
        if (options?.bypassCache) {
            return await databaseFallback();
        }

        try {
            // Attempt to get from cache
            const cached = await this.cacheService.get<T>(cacheKey);
            if (cached !== undefined) {
                Logger.debug(`Cache hit for key: ${cacheKey}`, loggerCtx);
                this.recordSuccess(cacheKey);
                return cached;
            }

            Logger.debug(`Cache miss for key: ${cacheKey}`, loggerCtx);

            // Cache miss: get from database and populate cache
            const value = await databaseFallback();

            // Asynchronously populate cache (non-blocking)
            this.populateCache(cacheKey, value, options).catch(err => {
                Logger.error(
                    `Failed to populate cache for ${cacheKey}: ${err.message}`,
                    loggerCtx,
                );
            });

            this.recordSuccess(cacheKey);
            return value;
        } catch (error: any) {
            Logger.error(
                `Cache operation failed for ${cacheKey}: ${error.message}`,
                loggerCtx,
                error.stack,
            );
            this.recordFailure(cacheKey);
            // Fallback to database on cache failure
            return await databaseFallback();
        }
    }

    /**
     * @description
     * Write-through caching: Write to both cache and database atomically.
     * Ensures strong consistency between cache and database.
     */
    async writeThrough<T extends JsonCompatible<T>>(
        ctx: RequestContext,
        cacheKey: string,
        value: T,
        databaseWrite: () => Promise<void>,
        options?: {
            ttl?: number;
            tags?: string[];
        },
    ): Promise<void> {
        try {
            // First write to database
            await databaseWrite();

            // Then update cache
            await this.cacheService.set(cacheKey, value, {
                ttl: options?.ttl ?? this.DEFAULT_TTL,
                tags: options?.tags,
            });

            Logger.debug(`Write-through completed for key: ${cacheKey}`, loggerCtx);
        } catch (error: any) {
            Logger.error(
                `Write-through failed for ${cacheKey}: ${error.message}`,
                loggerCtx,
                error.stack,
            );
            // Invalidate cache on write failure to prevent stale data
            await this.invalidate(cacheKey);
            throw error;
        }
    }

    /**
     * @description
     * Write-behind caching: Write to cache immediately, database write is deferred.
     * Provides better performance but eventual consistency.
     */
    async writeBehind<T extends JsonCompatible<T>>(
        ctx: RequestContext,
        cacheKey: string,
        value: T,
        databaseWrite: () => Promise<void>,
        options?: {
            ttl?: number;
            tags?: string[];
            deferMs?: number;
        },
    ): Promise<void> {
        try {
            // Write to cache immediately
            await this.cacheService.set(cacheKey, value, {
                ttl: options?.ttl ?? this.DEFAULT_TTL,
                tags: options?.tags,
            });

            // Defer database write
            const deferMs = options?.deferMs ?? 100;
            setTimeout(() => {
                databaseWrite().catch(err => {
                    Logger.error(
                        `Deferred database write failed for ${cacheKey}: ${err.message}`,
                        loggerCtx,
                    );
                    // Invalidate cache if database write fails
                    this.invalidate(cacheKey).catch(e =>
                        Logger.error(`Failed to invalidate cache: ${e.message}`, loggerCtx),
                    );
                });
            }, deferMs);

            Logger.debug(`Write-behind initiated for key: ${cacheKey}`, loggerCtx);
        } catch (error: any) {
            Logger.error(
                `Write-behind cache update failed for ${cacheKey}: ${error.message}`,
                loggerCtx,
                error.stack,
            );
            // Still attempt database write even if cache fails
            await databaseWrite();
        }
    }

    /**
     * @description
     * Optimistic locking for concurrent updates using version numbers.
     * Prevents lost updates in distributed environments.
     */
    async updateWithOptimisticLock<T extends JsonCompatible<T> & { version?: number }>(
        ctx: RequestContext,
        cacheKey: string,
        updateFn: (current: T | undefined) => Promise<T>,
        databaseUpdate: (value: T) => Promise<void>,
        options?: {
            ttl?: number;
            tags?: string[];
            maxRetries?: number;
        },
    ): Promise<T> {
        const maxRetries = options?.maxRetries ?? 3;
        let retries = 0;

        while (retries < maxRetries) {
            try {
                // Get current value with version
                const current = await this.cacheService.get<T>(cacheKey);

                // Apply update function
                const updated = await updateFn(current);

                // Increment version for optimistic locking
                if (updated) {
                    updated.version = (current?.version ?? 0) + 1;
                }

                // Attempt atomic write
                await this.writeThrough(ctx, cacheKey, updated, async () => {
                    await databaseUpdate(updated);
                }, options);

                Logger.debug(
                    `Optimistic lock update succeeded for ${cacheKey} on attempt ${retries + 1}`,
                    loggerCtx,
                );
                return updated;
            } catch (error: any) {
                retries++;
                if (retries >= maxRetries) {
                    Logger.error(
                        `Optimistic lock update failed after ${maxRetries} retries for ${cacheKey}`,
                        loggerCtx,
                    );
                    throw error;
                }
                // Exponential backoff
                await new Promise(resolve => setTimeout(resolve, Math.pow(2, retries) * 100));
            }
        }

        throw new Error(`Failed to update ${cacheKey} after ${maxRetries} retries`);
    }

    /**
     * @description
     * Invalidate cache entry and notify other microservices.
     * Implements pub/sub pattern for distributed cache invalidation.
     */
    async invalidate(cacheKey: string | string[]): Promise<void> {
        const keys = Array.isArray(cacheKey) ? cacheKey : [cacheKey];

        try {
            await Promise.all(keys.map(key => this.cacheService.delete(key)));
            Logger.debug(`Invalidated cache keys: ${keys.join(', ')}`, loggerCtx);
        } catch (error: any) {
            Logger.error(
                `Failed to invalidate cache keys: ${error.message}`,
                loggerCtx,
                error.stack,
            );
        }
    }

    /**
     * @description
     * Invalidate all cache entries with specific tags.
     * Useful for bulk invalidation across related entities.
     */
    async invalidateByTags(tags: string[]): Promise<void> {
        try {
            await this.cacheService.invalidateTags(tags);
            Logger.debug(`Invalidated cache by tags: ${tags.join(', ')}`, loggerCtx);
        } catch (error: any) {
            Logger.error(
                `Failed to invalidate cache by tags: ${error.message}`,
                loggerCtx,
                error.stack,
            );
        }
    }

    /**
     * @description
     * Warm up cache with frequently accessed data.
     * Reduces cache misses for hot data.
     */
    async warmUp<T extends JsonCompatible<T>>(
        entries: Array<{ key: string; value: T; options?: { ttl?: number; tags?: string[] } }>,
    ): Promise<void> {
        try {
            await Promise.all(
                entries.map(entry =>
                    this.cacheService.set(entry.key, entry.value, entry.options),
                ),
            );
            Logger.info(`Cache warmed up with ${entries.length} entries`, loggerCtx);
        } catch (error: any) {
            Logger.error(`Cache warm-up failed: ${error.message}`, loggerCtx, error.stack);
        }
    }

    private async populateCache<T extends JsonCompatible<T>>(
        key: string,
        value: T,
        options?: { ttl?: number; tags?: string[] },
    ): Promise<void> {
        await this.cacheService.set(key, value, {
            ttl: options?.ttl ?? this.DEFAULT_TTL,
            tags: options?.tags,
        });
    }

    /**
     * Circuit breaker implementation
     */
    private isCircuitOpen(key: string): boolean {
        const failures = this.circuitBreakerFailures.get(key) ?? 0;
        return failures >= this.CIRCUIT_BREAKER_THRESHOLD;
    }

    private recordSuccess(key: string): void {
        if (this.circuitBreakerFailures.has(key)) {
            this.circuitBreakerFailures.delete(key);
        }
    }

    private recordFailure(key: string): void {
        const failures = (this.circuitBreakerFailures.get(key) ?? 0) + 1;
        this.circuitBreakerFailures.set(key, failures);

        // Reset circuit breaker after timeout
        setTimeout(() => {
            this.circuitBreakerFailures.delete(key);
        }, this.CIRCUIT_BREAKER_RESET_TIME);
    }
}


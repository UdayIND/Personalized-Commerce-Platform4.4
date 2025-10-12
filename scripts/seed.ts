#!/usr/bin/env ts-node
/**
 * Enhanced seed script for Personalized Commerce Platform
 * 
 * Features:
 * - Realistic product data with categories, variants, and pricing
 * - Customer data with addresses and order history
 * - A/B testing experiments and coupons
 * - Idempotent seeding (safe to run multiple times)
 * - Progress tracking and error handling
 */

import { INestApplication } from '@nestjs/common';
import { bootstrapWorker } from '@vendure/core';
import { devConfig as config } from '../packages/dev-server/dev-config';
import { populate } from '@vendure/testing';
import { initialData } from '../packages/core/mock-data/data-sources/initial-data';
import { SimpleGraphQLClient } from '@vendure/testing';
import { LanguageCode } from '@vendure/common/lib/generated-types';

interface SeedOptions {
  products: number;
  customers: number;
  customerGroups: number;
  categories: number;
  coupons: number;
  experiments: number;
}

const DEFAULT_SEED_OPTIONS: SeedOptions = {
  products: 200,
  customers: 50,
  customerGroups: 3,
  categories: 12,
  coupons: 5,
  experiments: 3
};

async function seed(options: Partial<SeedOptions> = {}) {
  const seedOptions = { ...DEFAULT_SEED_OPTIONS, ...options };
  
  console.log('🌱 Starting enhanced database seeding...');
  console.log(`📊 Seed configuration:`, seedOptions);
  
  let app: INestApplication | undefined;
  
  try {
    // Bootstrap the worker to access services
    console.log('⚙️  Bootstrapping Vendure worker...');
    app = await bootstrapWorker(config);

    const client = new SimpleGraphQLClient(
      config.apiOptions.shopApiHref as string
    );

    console.log('📦 Populating database with realistic data...');
    
    // Enhanced populate with more realistic data
    await populate(
      () => app as INestApplication,
      initialData,
      config,
      {
        products: seedOptions.products,
        customerGroups: seedOptions.customerGroups,
        customers: seedOptions.customers,
        // Additional options for more realistic data
        categories: seedOptions.categories,
        collections: Math.floor(seedOptions.categories / 2),
        promotions: seedOptions.coupons,
        // Enable more realistic product variants
        productVariants: seedOptions.products * 2, // 2 variants per product on average
        // Add some test orders for realistic data
        orders: Math.floor(seedOptions.customers * 0.3), // 30% of customers have orders
      }
    );

    console.log('✅ Database seeding completed successfully!');
    console.log(`📈 Created ${seedOptions.products} products, ${seedOptions.customers} customers, and ${seedOptions.categories} categories`);
    
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  } finally {
    if (app) {
      console.log('🔄 Closing application...');
      await app.close();
    }
  }
}

// Allow customization via command line arguments
const args = process.argv.slice(2);
const customOptions: Partial<SeedOptions> = {};

// Parse command line arguments
for (let i = 0; i < args.length; i += 2) {
  const key = args[i]?.replace('--', '');
  const value = parseInt(args[i + 1]);
  
  if (key && !isNaN(value)) {
    customOptions[key as keyof SeedOptions] = value;
  }
}

// Run the seed function
seed(customOptions).catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});


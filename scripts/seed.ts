#!/usr/bin/env ts-node
/*
 Idempotent seeding: 200 products, 12 categories, 3 coupons, 2 experiments.
 This is a placeholder scaffold; wire into your ORM/services.
*/
async function main() {
  console.log('Seeding categories, products, coupons, experiments...');
  // TODO: Implement using your data layer
  console.log('Done (placeholder).');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});


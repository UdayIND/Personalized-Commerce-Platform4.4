# ADR 0005: Experimentation (A/B) Approach

- Status: Accepted
- Date: 2025-02-10

## Context
We need product-led experimentation with low complexity.

## Decision
Sticky bucketing by userId with exposure and goal events (add_to_cart, checkout_complete). Use Redis to store buckets and recent CTR; export to analytics.

## Consequences
- Minimal infra; integrates with cache/telemetry.
- Requires governance for experiment lifecycle.

# ADR 0002: Cache-Aside Design with Redis

- Status: Accepted
- Date: 2025-02-02

## Context
Frequent reads on catalog, prices, and availability benefit from a cache.

## Decision
Use cache-aside with Redis. Provide helpers: getJSON, setJSON, invalidateByPattern, versionTag. Use tag-based invalidation via pub/sub events.

## Consequences
- Read latency improves; cache hit-rate tracked via metrics.
- Writers emit invalidation events to maintain consistency.

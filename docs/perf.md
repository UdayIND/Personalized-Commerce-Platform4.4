# Performance & Load Testing

## Environment
- Node 20, Postgres 16, Redis 7
- Machine: M-series dev laptop

## k6 Scenarios

```bash
k6 run benchmarks/k6/search.js
k6 run benchmarks/k6/pdp.js
k6 run benchmarks/k6/checkout.js
```

## Metrics to Watch
- API p95 latency
- Cache hit rate
- Error rate (checkout)
- Web Vitals (LCP/CLS)

## Results (Example)
- Search p95: 120ms (warm cache)
- PDP p95: 180ms
- Checkout p95: 350ms

Numbers vary; re-run in your environment and update.

# ADR 0001: Rendering Strategy (SSR vs CSR)

- Status: Accepted
- Date: 2025-02-01

## Context
The dashboard is a React SPA. Public storefront is planned to support server-side rendering (SSR) for performance and SEO.

## Decision
Adopt SSR for storefront pages with static hydration where applicable. Keep dashboard as CSR (behind auth) to reduce complexity.

## Consequences
- Better LCP/SEO for storefront.
- Slightly higher infra complexity for SSR runtime.

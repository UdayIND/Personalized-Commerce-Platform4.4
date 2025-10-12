# ADR 0004: Stripe Payments Integration

- Status: Accepted
- Date: 2025-02-07

## Context
We need a reliable payment gateway with checkout and webhooks.

## Decision
Integrate Stripe Checkout in test mode first. Store only necessary metadata; never store PAN. Use webhooks for order finalization.

## Consequences
- PCI surface minimized.
- Requires webhook secret and endpoint protection.

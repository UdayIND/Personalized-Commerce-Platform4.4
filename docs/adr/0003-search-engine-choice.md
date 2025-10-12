# ADR 0003: Search Engine Choice

- Status: Accepted
- Date: 2025-02-05

## Context
Autocomplete needs low latency. Full-text needs relevance. Options: PostgreSQL FTS, Meilisearch, Elasticsearch.

## Decision
- Trie-based in-memory autocomplete for suggestions.
- Start with PostgreSQL FTS for search. Abstract to allow swapping to Meilisearch later.

## Consequences
- Minimal ops footprint initially.
- Room to evolve to dedicated search if requirements grow.

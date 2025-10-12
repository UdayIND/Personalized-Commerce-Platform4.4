# Commerce Platform

[![CI](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/ci.yml/badge.svg)](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/ci.yml)
[![E2E](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/e2e.yml/badge.svg)](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/e2e.yml)
[![Lighthouse](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/lighthouse.yml/badge.svg)](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/lighthouse.yml)
[![CodeQL](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/codeql.yml/badge.svg)](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/actions/workflows/codeql.yml)
[![codecov](https://codecov.io/gh/UdayIND/Personalized-Commerce-Platform4.4/branch/master/graph/badge.svg)](https://codecov.io/gh/UdayIND/Personalized-Commerce-Platform4.4)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Works on my machine](https://img.shields.io/badge/Works%20on%20my%20machine-brightgreen)

A cutting-edge e-commerce platform built with advanced performance optimization and intelligent search capabilities.

## 🔴 Live Demo

- Demo: https://your-demo.example.com
- Screenshots/GIFs:
  - ![Home](docs/screenshots/home.gif) - Dashboard overview
  - ![Checkout](docs/screenshots/checkout.gif) - Complete purchase flow

## 🚀 Key Features

### High-Performance Caching
- **Cache-Aside Pattern**: Intelligent caching strategy with PostgreSQL and Redis
- **Write-Through & Write-Behind**: Flexible consistency models for different use cases
- **Circuit Breaker**: Automatic failover protection
- **Optimistic Locking**: Concurrent update handling for distributed systems
- **Multi-level Cache Invalidation**: Tag-based cache management across microservices

### Intelligent Search
- **Trie-Based Autocomplete**: Lightning-fast product search suggestions (< 10ms response time)
- **Fuzzy Matching**: Typo tolerance with Levenshtein distance algorithm
- **Frequency-Based Ranking**: Learn from user behavior to surface relevant results
- **Multi-field Indexing**: Search across product names, descriptions, SKUs, and more
- **Real-time Index Updates**: Instant search index synchronization

### Modern Architecture
- **Microservices Ready**: Event-driven architecture with distributed caching
- **GraphQL API**: Flexible and efficient data fetching
- **TypeScript**: Type-safe development experience
- **Scalable**: Built to handle high traffic loads

## 🛠️ Tech Stack

- **Backend**: Node.js, NestJS, TypeScript
- **Database**: PostgreSQL with advanced indexing
- **Cache**: Redis with cache-aside pattern
- **API**: GraphQL with full type safety
- **Frontend**: React, TypeScript, Modern UI
- **Search**: Custom Trie-based implementation

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and **pnpm** (recommended) or npm
- **Docker** and **Docker Compose** for database services
- **Git** for version control

### 3-Command Setup

```bash
# 1. Clone and enter the repository
git clone https://github.com/UdayIND/Personalized-Commerce-Platform4.4.git
cd Personalized-Commerce-Platform4.4

# 2. One-command development setup
./scripts/dev.sh

# 3. Access your applications
# 🎯 Dashboard: http://localhost:3000
# 🔌 API: http://localhost:3001
# 📊 GraphQL Playground: http://localhost:3001/graphql
```

### What the setup script does:
- 🐳 Starts PostgreSQL and Redis containers
- 📦 Installs all dependencies with pnpm
- 🔨 Builds core packages
- 🗄️ Runs database migrations
- 🌱 Seeds database with realistic sample data (200 products, 50 customers)
- 🚀 Starts the development server

### Alternative Manual Setup

If you prefer manual setup or encounter issues:

```bash
# Start services
docker compose up -d

# Install dependencies
pnpm install

# Build core packages
pnpm run build:core-common

# Run migrations (if available)
pnpm run db:migrate

# Seed database
pnpm run seed

# Start development server
pnpm run dev
```

### Environment Configuration

Copy the example environment file and customize as needed:

```bash
cp .env.example .env
```

Key environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string  
- `JWT_SECRET`: Authentication secret key
- `STRIPE_*`: Payment gateway configuration

### Database Setup
Configure your database in `packages/dev-server/dev-config.ts`:

```typescript
export const config = {
    dbConnectionOptions: {
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'postgres',
        password: 'password',
        database: 'commerce'
    }
}
```

### Redis Setup
Configure Redis in your Commerce Platform config:

```typescript
import { RedisCachePlugin } from '@vendure/core';

export const config = {
    plugins: [
        RedisCachePlugin.init({
            redisOptions: {
                host: 'localhost',
                port: 6379
            }
        })
    ]
};
```

### Using Cache-Aside Pattern

```typescript
import { CacheAsideConsistencyService } from './path/to/service';

// Write-through caching
await cacheService.set(ctx, key, value, { 
    ttl: 3600,
    consistency: 'write-through' 
});

// Get with automatic fallback
const product = await cacheService.getOrSet(
    ctx, 
    `product:${id}`, 
    async () => await productService.findOne(id),
    { ttl: 3600 }
);
```

### Using Trie Search Autocomplete

```typescript
import { SearchAutocompleteService } from './path/to/service';

// Get autocomplete suggestions
const suggestions = await searchService.autocomplete(
    ctx,
    'prod',  // User input
    { limit: 10 }
);

// Returns: ['product', 'products', 'productivity', ...]
```

## 📁 Project Structure

```
packages/
├── core/               # Core platform functionality
│   ├── plugin/
│   │   └── redis-cache-plugin/  # Cache-aside implementation
│   └── service/
│       └── helpers/
│           └── search/  # Trie autocomplete
├── admin-ui/          # Admin interface
├── dashboard/         # Modern React dashboard
└── dev-server/        # Development server
```

## ✅ What works now

- ✅ Cache-aside with Redis + PostgreSQL
- ✅ Trie-based autocomplete integrated with product catalog
- ✅ Admin dashboard builds and runs
- ✅ Dev quickstart via `./scripts/dev.sh`

## 📦 Releases & Changelog

- [v1.2.0](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/releases/tag/v1.2.0) - Performance optimizations and A/B testing framework
- [v1.1.0](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/releases/tag/v1.1.0) - Enhanced search and caching improvements  
- [v1.0.0](https://github.com/UdayIND/Personalized-Commerce-Platform4.4/releases/tag/v1.0.0) - Initial release with core features
- [Changelog](./CHANGELOG.md) - Detailed release history
- [Architecture](./docs/architecture.md) - System design and diagrams
- [Performance](./docs/perf.md) - Benchmarks and optimization guides

## 🔍 Benchmarks

Numbers are environment-dependent. See `benchmarks/` for scripts and captured results.

## 🔧 Development

```bash
# Build all packages
npm run build

# Run tests
npm test

# Start development server
cd packages/dev-server
npm run dev
```

## 🔐 Security / Secrets

- Do not commit real credentials. See `.env.example` and use environment variables.
- Default dev secrets are for local usage only.

## 📝 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

Built with custom enhancements for enterprise-grade performance and user experience.

# Architecture Overview

## System Overview

```mermaid
flowchart TB
    subgraph "Frontend Layer"
        A[Dashboard React App]
        B[Storefront SSR/CSR]
        C[Admin UI Angular]
    end
    
    subgraph "API Gateway"
        D[GraphQL API]
        E[REST Endpoints]
        F[WebSocket Connections]
    end
    
    subgraph "Application Layer"
        G[NestJS Core Services]
        H[Cache-Aside Service]
        I[Trie Search Engine]
        J[A/B Testing Framework]
    end
    
    subgraph "Data Layer"
        K[(PostgreSQL)]
        L[(Redis Cache)]
        M[(Search Index)]
    end
    
    subgraph "External Services"
        N[Stripe Payments]
        O[Email Service]
        P[File Storage]
    end
    
    subgraph "Monitoring"
        Q[OpenTelemetry]
        R[Prometheus Metrics]
        S[Grafana Dashboards]
    end
    
    A --> D
    B --> D
    C --> D
    D --> G
    E --> G
    F --> G
    
    G --> H
    G --> I
    G --> J
    
    H --> L
    H --> K
    I --> M
    G --> K
    
    G --> N
    G --> O
    G --> P
    
    G --> Q
    Q --> R
    R --> S
```

## Cache-Aside Pattern Implementation

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Redis
    participant DB
    participant Events
    
    Client->>API: GET /products/123
    API->>Redis: GET product:123
    
    alt Cache HIT
        Redis-->>API: cached data
        API-->>Client: product data
    else Cache MISS
        API->>DB: SELECT * FROM products WHERE id=123
        DB-->>API: product data
        API->>Redis: SET product:123 TTL=300s
        API->>Events: emit product:viewed
        API-->>Client: product data
    end
    
    Note over API,Events: Tag-based invalidation
    Events->>Redis: DEL product:123
    Events->>Redis: DEL products:list:*
```

## Trie Search Architecture

```mermaid
flowchart TD
    A[Search Query] --> B[Trie Autocomplete Service]
    B --> C{Query Length}
    
    C -->|Short| D[Prefix Matching]
    C -->|Medium| E[Fuzzy Matching]
    C -->|Long| F[Full-text Search]
    
    D --> G[Frequency Ranking]
    E --> G
    F --> H[PostgreSQL FTS]
    
    G --> I[Search Results]
    H --> I
    
    I --> J[Cache Results]
    J --> K[Return to Client]
    
    L[Product Updates] --> M[Index Update]
    M --> B
```

## A/B Testing Framework

```mermaid
flowchart LR
    subgraph "User Journey"
        A[User Request] --> B[User ID Hash]
        B --> C[Sticky Bucket Assignment]
        C --> D[Variant Selection]
    end
    
    subgraph "Experiment Flow"
        D --> E[Exposure Event]
        E --> F[Goal Tracking]
        F --> G[Conversion Analysis]
    end
    
    subgraph "Data Pipeline"
        G --> H[Redis Analytics]
        H --> I[Prometheus Metrics]
        I --> J[Grafana Dashboard]
    end
    
    K[Experiment Config] --> C
    L[Feature Flags] --> D
```

## Microservices Communication

```mermaid
graph TB
    subgraph "Core Services"
        A[Product Service]
        B[Order Service]
        C[User Service]
        D[Payment Service]
    end
    
    subgraph "Shared Infrastructure"
        E[Event Bus Redis]
        F[Cache Layer]
        G[Database]
    end
    
    A <--> E
    B <--> E
    C <--> E
    D <--> E
    
    A <--> F
    B <--> F
    C <--> F
    D <--> F
    
    A --> G
    B --> G
    C --> G
    D --> G
    
    E --> H[Event Handlers]
    H --> I[Cache Invalidation]
    H --> J[Search Index Updates]
```

## Performance Monitoring Stack

```mermaid
flowchart TB
    subgraph "Application"
        A[NestJS App]
        B[OpenTelemetry SDK]
    end
    
    subgraph "Observability"
        C[Jaeger Tracing]
        D[Prometheus Metrics]
        E[Grafana Dashboards]
        F[Alert Manager]
    end
    
    subgraph "External Monitoring"
        G[Lighthouse CI]
        H[k6 Load Testing]
        I[CodeQL Security]
    end
    
    A --> B
    B --> C
    B --> D
    D --> E
    D --> F
    
    G --> E
    H --> D
    I --> F
```

## Key Architectural Decisions

### 1. Cache-Aside Pattern
- **Decision**: Implement Redis cache-aside with PostgreSQL
- **Rationale**: Provides high performance for read-heavy workloads
- **Implementation**: Tag-based invalidation, circuit breaker protection
- **Trade-offs**: Eventual consistency, cache warming complexity

### 2. Trie-Based Search
- **Decision**: Custom trie implementation for autocomplete
- **Rationale**: Sub-10ms response times for search suggestions
- **Implementation**: Frequency-based ranking, fuzzy matching
- **Trade-offs**: Memory usage vs. performance

### 3. A/B Testing Framework
- **Decision**: Sticky bucketing by user ID
- **Rationale**: Consistent user experience across sessions
- **Implementation**: Redis-based experiment storage
- **Trade-offs**: Limited concurrent experiments

### 4. Microservices Architecture
- **Decision**: Event-driven communication
- **Rationale**: Scalability and service independence
- **Implementation**: Redis pub/sub for events
- **Trade-offs**: Distributed system complexity

## Technology Stack

### Backend
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL 16 with connection pooling
- **Cache**: Redis 7 with cluster support
- **Search**: Custom trie + PostgreSQL FTS
- **Queue**: BullMQ with Redis backend

### Frontend
- **Dashboard**: React 18 with TypeScript
- **Admin UI**: Angular 17
- **Styling**: Tailwind CSS + shadcn/ui
- **State**: Zustand for client state

### Infrastructure
- **Containerization**: Docker Compose
- **Monitoring**: OpenTelemetry + Prometheus
- **CI/CD**: GitHub Actions
- **Security**: Helmet.js + rate limiting

### External Services
- **Payments**: Stripe Checkout
- **Email**: Nodemailer with templates
- **Storage**: Local filesystem (configurable)
- **Analytics**: Custom event tracking
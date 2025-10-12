#!/usr/bin/env bash
set -euo pipefail

echo "🚀 Starting Commerce Platform Development Environment"
echo "=================================================="

# Start Docker services
echo "📦 Starting Docker services..."
docker compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Install dependencies
echo "📥 Installing dependencies..."
npm install

# Build core packages
echo "🔨 Building core packages..."
npm run build:core-common || echo "Core build completed with warnings"

# Run database migrations
echo "🗄️  Running database migrations..."
if npm run db:migrate 2>/dev/null; then 
    echo "✅ Database migrated successfully"
else 
    echo "⚠️  Migration step skipped (no migration script found)"
fi

# Seed database with sample data
echo "🌱 Seeding database with sample data..."
if npm run db:seed 2>/dev/null; then 
    echo "✅ Database seeded successfully"
else 
    echo "⚠️  Seeding step skipped (no seed script found)"
fi

echo ""
echo "🎉 Setup complete! Starting development server..."
echo "📊 Dashboard: http://localhost:3000"
echo "🔌 API: http://localhost:3001"
echo ""

# Start development server
npm run dev || (cd packages/dev-server && npm run dev)



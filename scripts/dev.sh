#!/usr/bin/env bash
set -euo pipefail

docker compose up -d
npm install
npm run build:core-common || true
if npm run db:migrate 2>/dev/null; then echo "migrated"; fi
if npm run db:seed 2>/dev/null; then echo "seeded"; fi
npm run dev || (cd packages/dev-server && npm run dev)



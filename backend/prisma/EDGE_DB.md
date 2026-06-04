# GARUDA EDGE Database Architecture

GARUDA EDGE shares a Supabase PostgreSQL instance with **GARUDA MAIN** but persists only two edge-owned tables.

## GARUDA MAIN tables (never drop, never Prisma push)

`users`, `organizations`, `branches`, `user_sessions`, `roles`, `permissions`, and all other platform tables listed in `backend/db/edgeTableRegistry.js`.

Edge reads MAIN auth via raw SQL in `userRepository.js` and stores refresh sessions in platform `user_sessions`.

## GARUDA EDGE tables

| Table | Prisma model | Purpose |
|-------|--------------|---------|
| `feature_logs` | `FeatureLog` | Feature execution and diagnostic logs from edge services |
| `alert_media` | `AlertMedia` | Snapshot, clip, and playback media references for alerts |

## Commands

```bash
# Inspect DB (MAIN preserved)
npm run db:test
npm run db:list

# Drop legacy + current edge tables (dry-run)
npm run db:drop-edge

# Drop edge tables (execute)
npm run db:drop-edge:execute

# Deploy edge schema (feature_logs, alert_media)
npm run db:push-edge
```

## Safety

`scripts/dropEdgeTables.js` uses an allowlist. MAIN platform table names are denylisted and cannot be dropped.

Do **not** run plain `prisma db push` or `prisma migrate dev` against the shared database — use `npm run db:push-edge` instead.

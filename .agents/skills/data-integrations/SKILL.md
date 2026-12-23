---
name: data-integrations
description: >-
  Governs external API connectors, retries, rate-limit backoff, CSV fallback imports, deduplication,
  and ingestion run monitoring in Wezten. Activate when adding or maintaining external data sources.
---

# External Data Integrations

## Purpose
Build resilient, transparent, legally compliant data ingestion pipelines for international agricultural trade datasets.

## Constraints
- Never bypass logins, CAPTCHAs, paywalls, or robots/licensing restrictions.
- Never invent undocumented API endpoints; when a provider lacks a public REST API (e.g., APEDA, India TradeStat), document the limitation clearly and support manual official CSV imports.
- Handle HTTP 429 rate limits and transient network failures with bounded retries and timeouts (`AbortSignal.timeout`).
- Deduplicate imported rows via database unique constraints (`onConflictDoUpdate`) and log every execution in `trade_ingestion_runs`.
- Run long-running ingestion via CLI (`npm run ingest`) or background jobs, never inside public page renders.

## Workflow
1. Implement the `TradeConnector` interface in `src/lib/ingestion/connectors/`.
2. Register the connector in `src/lib/ingestion/service.ts` and document API availability & license terms in `docs/DATA_SOURCES.md`.
3. Validate every incoming row before persisting to PostgreSQL.

## Quality Checks
- Failed runs record `status = "failed"` and `errorMessage` in `trade_ingestion_runs`.
- Re-running the same dataset is idempotent (no duplicate rows).

## Common Mistakes to Avoid
- Storing external API keys in tracked files or client-exposed environment variables.

## References
- `src/lib/ingestion/`
- `docs/DATA_SOURCES.md`

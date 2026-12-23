---
name: trade-intelligence
description: >-
  Governs country-wise agricultural trade intelligence, official data sources (UN Comtrade,
  FAOSTAT, USDA FAS, Eurostat, APEDA, India TradeStat), attribution, and classification in Wezten.
  Activate when building or updating trade analytics or connectors.
---

# Agricultural Trade Intelligence

## Purpose
Deliver trustworthy, source-attributed import/export analytics without ever fabricating statistics or misrepresenting historical averages as live market prices.

## Constraints
- Supported sources: `un_comtrade`, `faostat`, `usda_fas`, `eurostat`, `apeda`, `india_tradestat`.
- Every record in `trade_statistics` must store `sourceId`, `sourceReference`, `reportingYear`, `unit`, `currency`, `retrievedAt`, and `classification` (`official_statistic`, `derived_calculation`, `forecast`, `indicative_price`, `unverified_third_party`).
- Never fabricate historical values to make charts look populated; display clear empty states when a corridor has no ingested official data.
- Never fetch external trade APIs synchronously on page render; ingest via CLI (`npm run ingest`) or Admin CSV upload and query cached PostgreSQL records.

## Workflow
1. Validate incoming records against official HS codes in `hs_codes`.
2. Deduplicate using the composite unique key on `trade_statistics` and log every run in `trade_ingestion_runs`.
3. Display source attribution and reporting period prominently alongside all charts and tables.

## Quality Checks
- Empty corridor trade pages emit `noindex` and are excluded from `/sitemaps/trade.xml`.
- Average unit value is explicitly labeled as a historical derived calculation (`trade_value_usd / quantity`).

## Common Mistakes to Avoid
- Labeling historical customs unit values as current spot prices.

## References
- `docs/DATA_SOURCES.md`
- `src/lib/ingestion/`

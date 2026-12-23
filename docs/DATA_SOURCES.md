# Wezten — Trade Data Sources & Provenance

## Integrity Policy
- No fabricated trade statistics or invented buyer records.
- Every `trade_statistics` row stores `classification`, `sourceReference`, `reportingYear`, `unit`, `currency`, and `retrievedAt`.
- Historical average unit values are never labeled as live spot prices.
- Every `importers` record carries explicit `provenanceType` (`verified_business`, `public_directory`, `historical_shipment`, `active_rfq_buyer`, `sample_demo`).

## Connectors (`src/lib/ingestion/`)
| Source Code | Provider | Access Mode | Notes |
|---|---|---|---|
| `un_comtrade` | UN Comtrade Database | `api_key_required` (public preview fallback) | Implemented in `connectors/un-comtrade.ts` with retry & HTTP 429 handling |
| `eurostat` | Eurostat Comext | `public_api` / CSV | EU member state (DE, NL) datasets via official CSV import |
| `faostat` | FAOSTAT | `public_api` / CSV | CC BY-NC-SA 3.0 IGO bulk CSV import |
| `usda_fas` | USDA FAS | `api_key_required` / CSV | Requires free `USDA_FAS_API_KEY`; CSV import supported |
| `apeda` | APEDA AgriXchange | `manual_csv` | No public REST API; official CSV upload |
| `india_tradestat` | India TradeStat | `manual_csv` | No public REST API; official CSV upload |

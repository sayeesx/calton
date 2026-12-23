---
name: rfq-and-quotation-workflows
description: >-
  Governs Buyer RFQ publishing, Supplier quotation submission/revision/withdrawal, and atomic
  PostgreSQL quotation acceptance workflows in Wezten. Activate when modifying RFQ or quotation logic.
---

# RFQ & Quotation Workflows

## Purpose
Provide a reliable, auditable B2B Request-for-Quotation and multi-supplier quotation comparison lifecycle with strict state integrity.

## Constraints
- Supported RFQ statuses: `draft`, `published`, `open`, `quotation_received`, `negotiating`, `accepted`, `rejected`, `closed`, `expired`.
- Supported Quotation statuses: `submitted`, `revised`, `under_review`, `clarification_requested`, `accepted`, `rejected`, `withdrawn`, `expired`.
- All cross-table state transitions MUST run inside a PostgreSQL transaction (`withRlsContext`):
  - Submitting a quotation transitions an `open`/`published` RFQ to `quotation_received`.
  - Accepting a quotation atomically sets the winning quote to `accepted`, marks competing quotes on that RFQ `rejected`, and sets the RFQ to `accepted` with `acceptedQuotationId`.
- Enforce strict confidentiality under RLS: competing suppliers must never see each other's quotations.

## Workflow
1. Validate quantities, positive unit prices, currency, Incoterms, and closing/validity dates with Zod.
2. Enforce role and ownership checks (only buyers create/evaluate RFQs; only suppliers submit/revise/withdraw quotes).
3. Record audit log entries for every transition.

## Quality Checks
- Double-accepting a quotation on an already-accepted RFQ is rejected cleanly.
- RLS tests confirm Supplier B cannot read Supplier A's quotation.

## Common Mistakes to Avoid
- Allowing buyers to accept a quotation without atomically updating the parent RFQ and competing quotes.

## References
- `src/app/api/rfqs/`
- `src/app/api/quotations/`

---
name: data-privacy
description: >-
  Governs data minimization, protection of buyer/supplier contact info, lawful importer sourcing,
  and privacy compliance (India DPDP Act & EU GDPR) for Wezten. Activate when handling user or importer data.
---

# Data Privacy & Compliance

## Purpose
Minimize personal data exposure and handle business contact records responsibly across India, GCC, and EU jurisdictions (including DPDP Act and GDPR considerations).

## Constraints
- Collect only business information necessary for B2B trade facilitation and verification.
- Never expose private user emails, phone numbers, or verification documents on public pages.
- Mask `importers.publicContactEmail` and `publicContactPhone` from unauthenticated visitors.
- Never scrape behind logins, CAPTCHAs, or paywalls; record source attribution and collection dates for all public directory records.
- Avoid unnecessary third-party tracking scripts.

## Workflow
1. Review every new form or importer field for data minimization.
2. Confirm public APIs and SSR props strip private personal/contact fields.
3. Support data correction and takedown requests via admin moderation and cascading deletes.

## Quality Checks
- Public pages do not leak private buyer contact details.
- Every importer record stores `sourceName`, `collectedAt`, and `provenanceType`.

## Common Mistakes to Avoid
- Serializing full `users` or `companies` rows (including `passwordHash` or private phone/email) into public JSON responses.

## References
- `SECURITY.md`
- `docs/DATA_SOURCES.md`

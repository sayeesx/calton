---
name: agricultural-b2b-domain
description: >-
  Provides agricultural export/import domain standards for Wezten including spices, coconut
  products, cashew grades, HS codes, MOQs, units, and trade terminology. Activate when modeling or
  validating agricultural catalog, RFQ, or trade features.
---

# Agricultural B2B Domain (Wezten)

## Purpose
Ensure accurate international agricultural trade terminology, HS classification, and commercial specification fields across Wezten.

## Launch Scope
- **Supply Origin**: India (expandable globally via `countries` & `regions` tables).
- **Demand Markets**: UAE (`AE`), Saudi Arabia (`SA`), Germany (`DE`), Netherlands (`NL`).
- **Initial Categories & Benchmark HS Codes**:
  - **Spices**: Black Pepper (`090411`, MG1/TGEB), Cardamom (`090831`, AGEB 8mm+), Turmeric (`091030`), Ginger (`091011`), Cinnamon (`090611`), Cloves (`090710`), Chilli (`090421`, S4/S17/Byadgi).
  - **Coconut Products**: Coconut Oil (`151311`), Copra (`120300`), Desiccated Coconut (`080111`), Coconut Milk (`210690`), Coconut Powder (`080111`).
  - **Cashew**: Raw Cashew Nuts (`080131`, KOR/nut count), Processed Cashew Kernels (`080132`, AFI grades W180/W210/W240/W320/W450), Cashew-based products (`200819`).

## Commercial Standards
- Standard units: `MT` (Metric Ton), `KG`, `Container` (20ft/40ft FCL).
- Standard Incoterms: `FOB`, `CIF`, `CFR`, `EXW`.
- Indian exporter registrations: `IEC` (DGFT), `GSTIN`, `FSSAI`, `Spices Board CRES`, `APEDA`, `BRCGS`, `ISO 22000`, `HACCP`.
- Asset-light model: Wezten connects businesses and never claims ownership of farms, warehouses, inventory, or vessels.

## Common Mistakes to Avoid
- Mixing retail units with bulk B2B units or omitting HS codes and grade specs from product/RFQ schemas.

## References
- `src/db/seed.ts`
- `src/lib/guides.ts`

import { z } from "zod";
import { HS_COMMODITY_MAP, type NormalizedTradeRecord } from "./types";
import { slugify } from "@/lib/utils";

const csvRowSchema = z.object({
  reporter_country_code: z.string().length(2),
  partner_country_code: z.string().max(3).optional().default("WLD"),
  hs_code: z.string().min(4).max(10),
  commodity_name: z.string().optional(),
  direction: z.enum(["import", "export"]),
  reporting_year: z.coerce.number().int().min(1990).max(2035),
  reporting_month: z
    .union([z.literal(""), z.coerce.number().int().min(1).max(12)])
    .optional(),
  trade_value_usd: z.coerce.number().nonnegative(),
  quantity: z.union([z.literal(""), z.coerce.number().nonnegative()]).optional(),
  unit: z.string().min(1).default("KG"),
  currency: z.string().length(3).default("USD"),
  classification: z
    .enum([
      "official_statistic",
      "derived_calculation",
      "forecast",
      "indicative_price",
      "unverified_third_party",
    ])
    .default("official_statistic"),
  source_reference: z.string().min(2),
});

export function parseTradeCsv(csvContent: string): {
  records: NormalizedTradeRecord[];
  errors: Array<{ line: number; message: string }>;
} {
  const lines = csvContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { records: [], errors: [{ line: 1, message: "CSV must include header row and at least one data row." }] };
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const records: NormalizedTradeRecord[] = [];
  const errors: Array<{ line: number; message: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
    const rawObj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rawObj[h] = cols[idx] ?? "";
    });

    const parsed = csvRowSchema.safeParse(rawObj);
    if (!parsed.success) {
      errors.push({
        line: i + 1,
        message: Object.entries(parsed.error.flatten().fieldErrors)
          .map(([k, v]) => `${k}: ${v?.join(", ")}`)
          .join("; "),
      });
      continue;
    }

    const d = parsed.data;
    const hsInfo = HS_COMMODITY_MAP[d.hs_code];
    const commodityName = d.commodity_name || hsInfo?.name || `HS ${d.hs_code}`;
    const commoditySlug = hsInfo?.slug || slugify(commodityName);

    records.push({
      reporterCountryCode: d.reporter_country_code.toUpperCase(),
      partnerCountryCode: d.partner_country_code ? d.partner_country_code.toUpperCase() : "WLD",
      hsCode: d.hs_code,
      commodityName,
      commoditySlug,
      direction: d.direction,
      reportingYear: d.reporting_year,
      reportingMonth: d.reporting_month === "" || d.reporting_month === undefined ? null : Number(d.reporting_month),
      tradeValueUsd: d.trade_value_usd,
      quantity: d.quantity === "" || d.quantity === undefined ? null : Number(d.quantity),
      unit: d.unit.toUpperCase(),
      currency: d.currency.toUpperCase(),
      classification: d.classification,
      sourceReference: d.source_reference,
      isSample: false,
    });
  }

  return { records, errors };
}

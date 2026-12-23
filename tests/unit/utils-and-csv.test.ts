import { describe, it, expect } from "vitest";
import { slugify, formatCurrency, computeProfileCompleteness } from "@/lib/utils";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { parseTradeCsv } from "@/lib/ingestion/csv-parser";

describe("Core utilities", () => {
  it("generates clean lowercase SEO slugs", () => {
    expect(slugify("Kerala Green Cardamom (8mm Bold!)")).toBe("kerala-green-cardamom-8mm-bold");
    expect(slugify("  Indian Black Pepper — MG1  ")).toBe("indian-black-pepper-mg1");
  });

  it("formats currencies and falls back cleanly for missing prices", () => {
    expect(formatCurrency(4250, "USD")).toBe("$4,250.00");
    expect(formatCurrency(null, "USD")).toBe("On request");
  });

  it("computes company profile completeness accurately", () => {
    const partial = computeProfileCompleteness({
      name: "Test Agro",
      countryCode: "IN",
      businessEmail: "test@example.com",
    });
    expect(partial.percentage).toBe(25);
    expect(partial.missing).toContain("Legal Business Name");
    expect(partial.missing).toContain("Trade Registration (IEC / GSTIN / FSSAI)");
  });
});

describe("Security primitives", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("StrongPass!2026");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(verifyPassword("StrongPass!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPass!2026", hash)).toBe(false);
  });

  it("enforces sliding window rate limits", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    const third = checkRateLimit(key, 2, 60_000);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });
});

describe("Trade CSV parser", () => {
  it("parses valid official trade CSV rows and rejects malformed ones", () => {
    const csv = [
      "reporter_country_code,partner_country_code,hs_code,commodity_name,direction,reporting_year,reporting_month,trade_value_usd,quantity,unit,currency,classification,source_reference",
      "IN,WLD,090411,Black Pepper,export,2023,,85400000,18500000,KG,USD,official_statistic,UN Comtrade 2023",
      "INVALID,WLD,090411,Bad Row,export,2023,,100,10,KG,USD,official_statistic,Ref",
    ].join("\n");

    const { records, errors } = parseTradeCsv(csv);
    expect(records).toHaveLength(1);
    expect(records[0].reporterCountryCode).toBe("IN");
    expect(records[0].commoditySlug).toBe("black-pepper");
    expect(records[0].tradeValueUsd).toBe(85400000);
    expect(errors).toHaveLength(1);
    expect(errors[0].line).toBe(3);
  });
});

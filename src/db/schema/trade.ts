import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  numeric,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import {
  importerProvenanceEnum,
  tradeDataClassificationEnum,
  tradeDirectionEnum,
  verificationStatusEnum,
} from "./enums";
import { countries, hsCodes, productCategories } from "./taxonomy";

export const importers = pgTable(
  "importers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    companyName: text("company_name").notNull(),
    countryCode: text("country_code")
      .notNull()
      .references(() => countries.code, { onDelete: "restrict" }),
    city: text("city"),
    website: text("website"),
    businessType: text("business_type").notNull(), // Importer, Distributor, Food Processor, Wholesaler
    industry: text("industry"),
    publicContactEmail: text("public_contact_email"),
    publicContactPhone: text("public_contact_phone"),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url"),
    collectedAt: timestamp("collected_at", { withTimezone: true }).notNull(),
    provenanceType: importerProvenanceEnum("provenance_type").notNull(),
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("unverified"),
    historicalTradeSummary: text("historical_trade_summary"),
    lastKnownImportAt: timestamp("last_known_import_at", { withTimezone: true }),
    hasActiveRfq: boolean("has_active_rfq").notNull().default(false),
    isPublic: boolean("is_public").notNull().default(true),
    isSample: boolean("is_sample").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("importers_slug_idx").on(table.slug),
    index("importers_country_provenance_idx").on(table.countryCode, table.provenanceType),
    index("importers_verification_idx").on(table.verificationStatus),
  ]
);

export const importerProducts = pgTable(
  "importer_products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    importerId: uuid("importer_id")
      .notNull()
      .references(() => importers.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => productCategories.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    productSlug: text("product_slug").notNull(),
    hsCode: text("hs_code").references(() => hsCodes.code, { onDelete: "set null" }),
  },
  (table) => [
    index("importer_products_importer_idx").on(table.importerId),
    index("importer_products_hs_idx").on(table.hsCode),
    index("importer_products_slug_idx").on(table.productSlug),
  ]
);

export const tradeDataSources = pgTable(
  "trade_data_sources",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull(), // un_comtrade, faostat, usda_fas, eurostat, apeda, india_tradestat
    name: text("name").notNull(),
    websiteUrl: text("website_url").notNull(),
    apiAvailability: text("api_availability").notNull(), // public_api, api_key_required, manual_csv
    licenseNotes: text("license_notes").notNull(),
    lastRetrievedAt: timestamp("last_retrieved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("trade_sources_code_idx").on(table.code)]
);

export const tradeStatistics = pgTable(
  "trade_statistics",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => tradeDataSources.id, { onDelete: "restrict" }),
    reporterCountryCode: text("reporter_country_code")
      .notNull()
      .references(() => countries.code, { onDelete: "restrict" }),
    partnerCountryCode: text("partner_country_code"), // null or 'WLD' for World aggregate
    categoryId: uuid("category_id").references(() => productCategories.id, {
      onDelete: "set null",
    }),
    commoditySlug: text("commodity_slug").notNull(),
    commodityName: text("commodity_name").notNull(),
    hsCode: text("hs_code")
      .notNull()
      .references(() => hsCodes.code, { onDelete: "restrict" }),
    direction: tradeDirectionEnum("direction").notNull(),
    reportingYear: integer("reporting_year").notNull(),
    reportingMonth: integer("reporting_month"), // null for annual totals
    tradeValueUsd: numeric("trade_value_usd", { precision: 18, scale: 2 }).notNull(),
    quantity: numeric("quantity", { precision: 18, scale: 2 }),
    unit: text("unit").notNull().default("KG"),
    currency: text("currency").notNull().default("USD"),
    avgUnitValueUsd: numeric("avg_unit_value_usd", { precision: 14, scale: 4 }),
    classification: tradeDataClassificationEnum("classification")
      .notNull()
      .default("official_statistic"),
    sourceReference: text("source_reference").notNull(),
    retrievedAt: timestamp("retrieved_at", { withTimezone: true }).defaultNow().notNull(),
    isSample: boolean("is_sample").notNull().default(false),
  },
  (table) => [
    uniqueIndex("trade_stats_dedup_idx").on(
      table.sourceId,
      table.reporterCountryCode,
      table.partnerCountryCode,
      table.hsCode,
      table.direction,
      table.reportingYear,
      table.reportingMonth
    ),
    index("trade_stats_lookup_idx").on(
      table.reporterCountryCode,
      table.commoditySlug,
      table.reportingYear
    ),
    index("trade_stats_hs_dir_idx").on(table.hsCode, table.direction, table.reportingYear),
  ]
);

export const tradeIngestionRuns = pgTable(
  "trade_ingestion_runs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceCode: text("source_code").notNull(),
    status: text("status").notNull(), // running, succeeded, failed, partial
    recordsProcessed: integer("records_processed").notNull().default(0),
    recordsInserted: integer("records_inserted").notNull().default(0),
    errorMessage: text("error_message"),
    parameters: jsonb("parameters").$type<Record<string, unknown>>().default({}),
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [index("trade_runs_source_idx").on(table.sourceCode, table.startedAt)]
);

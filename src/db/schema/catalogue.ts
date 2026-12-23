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
import { productStatusEnum } from "./enums";
import { companies } from "./identity";
import { countries, hsCodes, productCategories, productSubcategories } from "./taxonomy";

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => productCategories.id, { onDelete: "restrict" }),
    subcategoryId: uuid("subcategory_id").references(() => productSubcategories.id, {
      onDelete: "set null",
    }),
    hsCode: text("hs_code").references(() => hsCodes.code, { onDelete: "set null" }),
    description: text("description").notNull(),
    originCountryCode: text("origin_country_code")
      .notNull()
      .references(() => countries.code, { onDelete: "restrict" }),
    originRegion: text("origin_region"),
    grade: text("grade"),
    qualitySpecs: jsonb("quality_specs").$type<Record<string, string>>().notNull().default({}),
    availableQuantity: numeric("available_quantity", { precision: 14, scale: 2 }),
    moq: numeric("moq", { precision: 14, scale: 2 }).notNull(),
    unit: text("unit").notNull().default("MT"), // MT, KG, Container
    indicativePrice: numeric("indicative_price", { precision: 14, scale: 2 }),
    currency: text("currency").notNull().default("USD"),
    packagingInfo: text("packaging_info"),
    shelfLife: text("shelf_life"),
    productionCapacity: text("production_capacity"),
    exportAvailable: boolean("export_available").notNull().default(true),
    targetCountries: jsonb("target_countries").$type<string[]>().notNull().default([]),
    status: productStatusEnum("status").notNull().default("draft"),
    isSample: boolean("is_sample").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("products_slug_idx").on(table.slug),
    index("products_company_status_idx").on(table.companyId, table.status),
    index("products_category_status_idx").on(table.categoryId, table.status),
    index("products_origin_idx").on(table.originCountryCode),
    index("products_hs_code_idx").on(table.hsCode),
  ]
);

export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull(),
    url: text("url").notNull(),
    altText: text("alt_text").notNull(),
    width: integer("width"),
    height: integer("height"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("product_images_product_idx").on(table.productId)]
);

export const productCertifications = pgTable(
  "product_certifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    name: text("name").notNull(), // e.g., FSSAI, Spices Board, ISO 22000, HACCP, Organic
    issuer: text("issuer"),
    certificateNumber: text("certificate_number"),
    validUntil: timestamp("valid_until", { withTimezone: true }),
  },
  (table) => [index("product_certs_product_idx").on(table.productId)]
);

export const productAvailability = pgTable(
  "product_availability",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    harvestSeason: text("harvest_season"),
    inStock: boolean("in_stock").notNull().default(true),
    leadTimeDays: integer("lead_time_days"),
    portOfLoading: text("port_of_loading"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("product_avail_product_idx").on(table.productId)]
);

export const slugRedirects = pgTable(
  "slug_redirects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    entityType: text("entity_type").notNull(), // product, supplier, category
    oldSlug: text("old_slug").notNull(),
    newSlug: text("new_slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("slug_redirects_entity_old_idx").on(table.entityType, table.oldSlug)]
);

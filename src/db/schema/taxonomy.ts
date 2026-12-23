import { pgTable, uuid, text, boolean, integer, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";

export const countries = pgTable(
  "countries",
  {
    code: text("code").primaryKey(), // ISO-3166-1 alpha-2, e.g. IN, AE, SA, DE, NL
    iso3: text("iso3").notNull(), // IND, ARE, SAU, DEU, NLD
    unM49Code: text("un_m49_code").notNull(), // 699, 784, 682, 276, 528 (for UN Comtrade)
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    region: text("region").notNull(),
    currencyCode: text("currency_code").notNull(),
    isLaunchSupplyMarket: boolean("is_launch_supply_market").notNull().default(false),
    isLaunchDemandMarket: boolean("is_launch_demand_market").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("countries_slug_idx").on(table.slug)]
);

export const regions = pgTable(
  "regions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    countryCode: text("country_code")
      .notNull()
      .references(() => countries.code, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
  },
  (table) => [uniqueIndex("regions_country_slug_idx").on(table.countryCode, table.slug)]
);

export const productCategories = pgTable(
  "product_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description").notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("product_categories_slug_idx").on(table.slug)]
);

export const productSubcategories = pgTable(
  "product_subcategories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => productCategories.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    defaultHsCode: text("default_hs_code"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("product_subcategories_slug_idx").on(table.slug),
    index("product_subcategories_cat_idx").on(table.categoryId),
  ]
);

export const hsCodes = pgTable(
  "hs_codes",
  {
    code: text("code").primaryKey(), // e.g., 090411, 090831, 080132
    chapter: text("chapter").notNull(),
    heading: text("heading").notNull(),
    description: text("description").notNull(),
    categoryId: uuid("category_id").references(() => productCategories.id, {
      onDelete: "set null",
    }),
    subcategoryId: uuid("subcategory_id").references(() => productSubcategories.id, {
      onDelete: "set null",
    }),
  },
  (table) => [index("hs_codes_category_idx").on(table.categoryId)]
);

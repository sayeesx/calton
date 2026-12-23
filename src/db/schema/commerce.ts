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
  conversationContextEnum,
  enquiryStatusEnum,
  quotationStatusEnum,
  rfqStatusEnum,
} from "./enums";
import { companies, users } from "./identity";
import { products } from "./catalogue";
import { countries, hsCodes, productCategories } from "./taxonomy";

export const rfqs = pgTable(
  "rfqs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    referenceCode: text("reference_code").notNull(),
    buyerCompanyId: uuid("buyer_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => productCategories.id, { onDelete: "restrict" }),
    productName: text("product_name").notNull(),
    hsCode: text("hs_code").references(() => hsCodes.code, { onDelete: "set null" }),
    requiredQuantity: numeric("required_quantity", { precision: 14, scale: 2 }).notNull(),
    unit: text("unit").notNull().default("MT"),
    grade: text("grade"),
    qualitySpecs: text("quality_specs"),
    packagingRequirements: text("packaging_requirements"),
    destinationCountryCode: text("destination_country_code")
      .notNull()
      .references(() => countries.code, { onDelete: "restrict" }),
    destinationPort: text("destination_port"),
    targetPrice: numeric("target_price", { precision: 14, scale: 2 }),
    currency: text("currency").notNull().default("USD"),
    requiredDeliveryDate: timestamp("required_delivery_date", { withTimezone: true }),
    additionalRequirements: text("additional_requirements"),
    closingDate: timestamp("closing_date", { withTimezone: true }).notNull(),
    status: rfqStatusEnum("status").notNull().default("open"),
    acceptedQuotationId: uuid("accepted_quotation_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("rfqs_ref_idx").on(table.referenceCode),
    uniqueIndex("rfqs_slug_idx").on(table.slug),
    index("rfqs_buyer_status_idx").on(table.buyerCompanyId, table.status),
    index("rfqs_category_status_idx").on(table.categoryId, table.status),
    index("rfqs_dest_status_idx").on(table.destinationCountryCode, table.status),
  ]
);

export const rfqAttachments = pgTable(
  "rfq_attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    rfqId: uuid("rfq_id")
      .notNull()
      .references(() => rfqs.id, { onDelete: "cascade" }),
    fileName: text("file_name").notNull(),
    storageKey: text("storage_key").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSizeBytes: integer("file_size_bytes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("rfq_attachments_rfq_idx").on(table.rfqId)]
);

export const quotations = pgTable(
  "quotations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    rfqId: uuid("rfq_id")
      .notNull()
      .references(() => rfqs.id, { onDelete: "cascade" }),
    supplierCompanyId: uuid("supplier_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    submittedByUserId: uuid("submitted_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    offeredQuantity: numeric("offered_quantity", { precision: 14, scale: 2 }).notNull(),
    unit: text("unit").notNull().default("MT"),
    unitPrice: numeric("unit_price", { precision: 14, scale: 2 }).notNull(),
    currency: text("currency").notNull().default("USD"),
    incoterms: text("incoterms"), // FOB, CIF, CFR, EXW
    productSpecs: text("product_specs"),
    packaging: text("packaging"),
    estimatedAvailability: text("estimated_availability"),
    leadTimeDays: integer("lead_time_days"),
    validUntil: timestamp("valid_until", { withTimezone: true }).notNull(),
    notes: text("notes"),
    status: quotationStatusEnum("status").notNull().default("submitted"),
    revisionNumber: integer("revision_number").notNull().default(1),
    buyerFeedback: text("buyer_feedback"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("quotations_rfq_idx").on(table.rfqId),
    index("quotations_supplier_idx").on(table.supplierCompanyId),
    uniqueIndex("quotations_rfq_supplier_idx").on(table.rfqId, table.supplierCompanyId),
  ]
);

export const quotationAttachments = pgTable(
  "quotation_attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quotationId: uuid("quotation_id")
      .notNull()
      .references(() => quotations.id, { onDelete: "cascade" }),
    fileName: text("file_name").notNull(),
    storageKey: text("storage_key").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSizeBytes: integer("file_size_bytes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("quotation_attachments_idx").on(table.quotationId)]
);

export const savedSuppliers = pgTable(
  "saved_suppliers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    buyerCompanyId: uuid("buyer_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    supplierCompanyId: uuid("supplier_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("saved_suppliers_pair_idx").on(table.buyerCompanyId, table.supplierCompanyId),
  ]
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subject: text("subject").notNull(),
    contextType: conversationContextEnum("context_type").notNull().default("general"),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    rfqId: uuid("rfq_id").references(() => rfqs.id, { onDelete: "set null" }),
    quotationId: uuid("quotation_id").references(() => quotations.id, { onDelete: "set null" }),
    buyerCompanyId: uuid("buyer_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    supplierCompanyId: uuid("supplier_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("conversations_buyer_idx").on(table.buyerCompanyId, table.lastMessageAt),
    index("conversations_supplier_idx").on(table.supplierCompanyId, table.lastMessageAt),
  ]
);

export const conversationParticipants = pgTable(
  "conversation_participants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    lastReadAt: timestamp("last_read_at", { withTimezone: true }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("conv_participants_unique_idx").on(table.conversationId, table.userId),
    index("conv_participants_user_idx").on(table.userId),
  ]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderUserId: uuid("sender_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    isFlagged: boolean("is_flagged").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("messages_conv_created_idx").on(table.conversationId, table.createdAt)]
);

export const messageAttachments = pgTable(
  "message_attachments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    messageId: uuid("message_id")
      .notNull()
      .references(() => messages.id, { onDelete: "cascade" }),
    fileName: text("file_name").notNull(),
    storageKey: text("storage_key").notNull(),
    mimeType: text("mime_type").notNull(),
    fileSizeBytes: integer("file_size_bytes").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("message_attachments_msg_idx").on(table.messageId)]
);

export const messageReports = pgTable(
  "message_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    messageId: uuid("message_id")
      .notNull()
      .references(() => messages.id, { onDelete: "cascade" }),
    reportedByUserId: uuid("reported_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reason: text("reason").notNull(),
    status: text("status").notNull().default("open"), // open, reviewed, dismissed, action_taken
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("message_reports_status_idx").on(table.status)]
);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    buyerCompanyId: uuid("buyer_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    supplierCompanyId: uuid("supplier_company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
    conversationId: uuid("conversation_id").references(() => conversations.id, {
      onDelete: "set null",
    }),
    subject: text("subject").notNull(),
    requestedQuantity: text("requested_quantity"),
    destinationCountry: text("destination_country"),
    message: text("message").notNull(),
    status: enquiryStatusEnum("status").notNull().default("open"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("enquiries_supplier_status_idx").on(table.supplierCompanyId, table.status),
    index("enquiries_buyer_status_idx").on(table.buyerCompanyId, table.status),
  ]
);

import { pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("app_role", ["supplier", "buyer", "admin"]);

export const supplierTypeEnum = pgEnum("supplier_type", [
  "exporter",
  "manufacturer",
  "processor",
  "producer",
  "fpo",
  "wholesaler",
]);

export const verificationStatusEnum = pgEnum("verification_status", [
  "unverified",
  "pending_review",
  "verified",
  "rejected",
  "suspended",
]);

export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "pending_review",
  "published",
  "archived",
  "rejected",
]);

export const importerProvenanceEnum = pgEnum("importer_provenance", [
  "verified_business",
  "public_directory",
  "historical_shipment",
  "active_rfq_buyer",
  "sample_demo",
]);

export const tradeDirectionEnum = pgEnum("trade_direction", ["import", "export"]);

export const tradeDataClassificationEnum = pgEnum("trade_data_classification", [
  "official_statistic",
  "derived_calculation",
  "forecast",
  "indicative_price",
  "unverified_third_party",
]);

export const rfqStatusEnum = pgEnum("rfq_status", [
  "draft",
  "published",
  "open",
  "quotation_received",
  "negotiating",
  "accepted",
  "rejected",
  "closed",
  "expired",
]);

export const quotationStatusEnum = pgEnum("quotation_status", [
  "submitted",
  "revised",
  "under_review",
  "clarification_requested",
  "accepted",
  "rejected",
  "withdrawn",
  "expired",
]);

export const enquiryStatusEnum = pgEnum("enquiry_status", [
  "open",
  "replied",
  "in_negotiation",
  "closed",
  "spam",
]);

export const conversationContextEnum = pgEnum("conversation_context", [
  "product",
  "rfq",
  "quotation",
  "general",
]);

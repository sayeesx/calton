export interface NormalizedTradeRecord {
  reporterCountryCode: string; // ISO-2 e.g. IN, AE, SA, DE, NL
  partnerCountryCode: string | null; // ISO-2 or WLD
  commoditySlug: string;
  commodityName: string;
  hsCode: string;
  direction: "import" | "export";
  reportingYear: number;
  reportingMonth: number | null;
  tradeValueUsd: number;
  quantity: number | null;
  unit: string;
  currency: string;
  classification:
    | "official_statistic"
    | "derived_calculation"
    | "forecast"
    | "indicative_price"
    | "unverified_third_party";
  sourceReference: string;
  isSample?: boolean;
}

export interface ConnectorFetchOptions {
  reporterCountryCode?: string;
  hsCodes?: string[];
  year?: number;
}

export interface TradeConnector {
  sourceCode: "un_comtrade" | "faostat" | "usda_fas" | "eurostat" | "apeda" | "india_tradestat";
  name: string;
  apiAvailability: "public_api" | "api_key_required" | "manual_csv";
  documentationUrl: string;
  fetchRecords(options: ConnectorFetchOptions): Promise<NormalizedTradeRecord[]>;
}

export const HS_COMMODITY_MAP: Record<string, { slug: string; name: string }> = {
  "090411": { slug: "black-pepper", name: "Black Pepper (Whole)" },
  "090831": { slug: "cardamom", name: "Cardamom (Whole)" },
  "091030": { slug: "turmeric", name: "Turmeric" },
  "091011": { slug: "ginger", name: "Ginger" },
  "090611": { slug: "cinnamon", name: "Cinnamon" },
  "090710": { slug: "cloves", name: "Cloves" },
  "090421": { slug: "chilli", name: "Dried Chilli (Capsicum)" },
  "151311": { slug: "coconut-oil", name: "Coconut Oil (Crude)" },
  "120300": { slug: "copra", name: "Copra" },
  "080111": { slug: "desiccated-coconut", name: "Desiccated Coconut" },
  "080131": { slug: "raw-cashew-nuts", name: "Raw Cashew Nuts (In-Shell)" },
  "080132": { slug: "cashew-kernels", name: "Cashew Kernels (Shelled)" },
};

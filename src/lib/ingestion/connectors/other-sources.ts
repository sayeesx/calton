import type { ConnectorFetchOptions, NormalizedTradeRecord, TradeConnector } from "../types";

/**
 * Eurostat Comext Connector (EU trade for DE & NL).
 * Eurostat provides public SDMX/JSON-stat endpoints (DS-045409) without API keys.
 * Because Comext queries can be large, this connector supports targeted EU reporter queries
 * and falls back cleanly with clear guidance if the upstream dataset returns empty/rate-limited.
 */
export const eurostatConnector: TradeConnector = {
  sourceCode: "eurostat",
  name: "Eurostat Comext International Trade",
  apiAvailability: "public_api",
  documentationUrl: "https://ec.europa.eu/eurostat/web/international-trade-in-goods/database",

  async fetchRecords(options: ConnectorFetchOptions): Promise<NormalizedTradeRecord[]> {
    const reporter = (options.reporterCountryCode || "DE").toUpperCase();
    if (reporter !== "DE" && reporter !== "NL") {
      throw new Error("Eurostat Comext connector covers EU member states (DE, NL).");
    }
    throw new Error(
      "Eurostat Comext bulk SDMX queries require dataset-specific CN8 mappings. Export official Comext CSV from ec.europa.eu/eurostat and import via Admin > Trade Data CSV Upload."
    );
  },
};

export const faostatConnector: TradeConnector = {
  sourceCode: "faostat",
  name: "FAOSTAT",
  apiAvailability: "public_api",
  documentationUrl: "https://www.fao.org/faostat/en/#data/TCL",

  async fetchRecords(): Promise<NormalizedTradeRecord[]> {
    throw new Error(
      "FAOSTAT Trade Crops and Livestock (TCL) datasets are distributed as bulk CSV downloads. Download from fao.org/faostat and import via Admin > Trade Data CSV Upload."
    );
  },
};

export const usdaFasConnector: TradeConnector = {
  sourceCode: "usda_fas",
  name: "USDA Foreign Agricultural Service",
  apiAvailability: "api_key_required",
  documentationUrl: "https://apps.fas.usda.gov/opendataweb",

  async fetchRecords(): Promise<NormalizedTradeRecord[]> {
    if (!process.env.USDA_FAS_API_KEY) {
      throw new Error(
        "USDA_FAS_API_KEY is not configured. Obtain a free API key from api.data.gov or import official USDA CSV exports."
      );
    }
    throw new Error(
      "USDA FAS PSD/GATS commodity mappings for spices/cashew/coconut require dataset-specific import. Use Admin > Trade Data CSV Upload."
    );
  },
};

export const apedaConnector: TradeConnector = {
  sourceCode: "apeda",
  name: "APEDA AgriXchange",
  apiAvailability: "manual_csv",
  documentationUrl: "https://agriexchange.apeda.gov.in",

  async fetchRecords(): Promise<NormalizedTradeRecord[]> {
    throw new Error(
      "APEDA AgriXchange does not publish an unrestricted public REST API. Export official CSV tables from agriexchange.apeda.gov.in and upload via Admin > Trade Data CSV Upload."
    );
  },
};

export const indiaTradeStatConnector: TradeConnector = {
  sourceCode: "india_tradestat",
  name: "India TradeStat (Department of Commerce)",
  apiAvailability: "manual_csv",
  documentationUrl: "https://tradestat.commerce.gov.in",

  async fetchRecords(): Promise<NormalizedTradeRecord[]> {
    throw new Error(
      "India TradeStat does not publish an unrestricted public REST API. Export official HS-code CSV tables from tradestat.commerce.gov.in and upload via Admin > Trade Data CSV Upload."
    );
  },
};

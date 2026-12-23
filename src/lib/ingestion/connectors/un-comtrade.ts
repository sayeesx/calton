import { HS_COMMODITY_MAP, type ConnectorFetchOptions, type NormalizedTradeRecord, type TradeConnector } from "../types";

const ISO2_TO_M49: Record<string, string> = {
  IN: "699",
  AE: "784",
  SA: "682",
  DE: "276",
  NL: "528",
};

const M49_TO_ISO2: Record<string, string> = {
  "699": "IN",
  "784": "AE",
  "682": "SA",
  "276": "DE",
  "528": "NL",
  "0": "WLD",
};

async function fetchWithRetry(url: string, headers: Record<string, string>, retries = 2): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
      if (res.status === 429 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  throw lastErr;
}

/**
 * UN Comtrade v1 API Connector.
 * - With UN_COMTRADE_API_KEY: uses full authenticated endpoint (comtradeapi.un.org/data/v1/get/C/A/HS)
 * - Without key: uses official UN Comtrade Public Preview endpoint (max 500 rows/request, rate-limited).
 */
export const unComtradeConnector: TradeConnector = {
  sourceCode: "un_comtrade",
  name: "UN Comtrade Database",
  apiAvailability: "api_key_required",
  documentationUrl: "https://comtradeapi.un.org/public/v1/preview/C/A/HS",

  async fetchRecords(options: ConnectorFetchOptions): Promise<NormalizedTradeRecord[]> {
    const apiKey = process.env.UN_COMTRADE_API_KEY;
    const reporterIso = (options.reporterCountryCode || "IN").toUpperCase();
    const reporterM49 = ISO2_TO_M49[reporterIso];
    if (!reporterM49) {
      throw new Error(`Unsupported reporter country code for UN Comtrade: ${reporterIso}`);
    }

    const year = options.year || new Date().getFullYear() - 2;
    const cmdCodes = (options.hsCodes?.length ? options.hsCodes : ["090411", "090831", "080132", "080111"]).join(",");

    const baseUrl = apiKey
      ? "https://comtradeapi.un.org/data/v1/get/C/A/HS"
      : "https://comtradeapi.un.org/public/v1/preview/C/A/HS";

    const url = new URL(baseUrl);
    url.searchParams.set("reporterCode", reporterM49);
    url.searchParams.set("period", String(year));
    url.searchParams.set("partnerCode", "0"); // World aggregate
    url.searchParams.set("cmdCode", cmdCodes);
    url.searchParams.set("flowCode", "M,X"); // Imports (M) and Exports (X)

    const headers: Record<string, string> = { Accept: "application/json" };
    if (apiKey) headers["Ocp-Apim-Subscription-Key"] = apiKey;

    const res = await fetchWithRetry(url.toString(), headers);
    if (!res.ok) {
      throw new Error(`UN Comtrade API responded with HTTP ${res.status}`);
    }

    const payload = (await res.json()) as { data?: Array<Record<string, unknown>> };
    const rows = Array.isArray(payload.data) ? payload.data : [];

    const normalized: NormalizedTradeRecord[] = [];
    for (const row of rows) {
      const hs = String(row.cmdCode || "");
      const hsInfo = HS_COMMODITY_MAP[hs];
      if (!hsInfo) continue;

      const flow = String(row.flowCode || "");
      const direction: "import" | "export" = flow === "X" ? "export" : "import";
      const primaryValue = Number(row.primaryValue ?? row.fobvalue ?? row.cifvalue ?? 0);
      const netWgt = row.netWgt != null ? Number(row.netWgt) : null;
      const partnerM49 = String(row.partnerCode ?? "0");

      if (!Number.isFinite(primaryValue) || primaryValue <= 0) continue;

      normalized.push({
        reporterCountryCode: reporterIso,
        partnerCountryCode: M49_TO_ISO2[partnerM49] || "WLD",
        hsCode: hs,
        commoditySlug: hsInfo.slug,
        commodityName: hsInfo.name,
        direction,
        reportingYear: Number(row.period || year),
        reportingMonth: null,
        tradeValueUsd: primaryValue,
        quantity: netWgt && Number.isFinite(netWgt) && netWgt > 0 ? netWgt : null,
        unit: "KG",
        currency: "USD",
        classification: "official_statistic",
        sourceReference: `UN Comtrade v1 (${year}, HS ${hs}, flow ${flow})`,
        isSample: false,
      });
    }

    return normalized;
  },
};

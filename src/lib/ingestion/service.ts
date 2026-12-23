import { eq } from "drizzle-orm";
import { adminDb } from "@/db";
import { tradeDataSources, tradeStatistics, tradeIngestionRuns, hsCodes } from "@/db/schema";
import type { ConnectorFetchOptions, NormalizedTradeRecord, TradeConnector } from "./types";
import { unComtradeConnector } from "./connectors/un-comtrade";
import {
  eurostatConnector,
  faostatConnector,
  usdaFasConnector,
  apedaConnector,
  indiaTradeStatConnector,
} from "./connectors/other-sources";

export const CONNECTORS: Record<string, TradeConnector> = {
  un_comtrade: unComtradeConnector,
  eurostat: eurostatConnector,
  faostat: faostatConnector,
  usda_fas: usdaFasConnector,
  apeda: apedaConnector,
  india_tradestat: indiaTradeStatConnector,
};

export async function ingestTradeRecords(
  sourceCode: string,
  records: NormalizedTradeRecord[],
  parameters: Record<string, unknown> = {}
) {
  const [source] = await adminDb
    .select()
    .from(tradeDataSources)
    .where(eq(tradeDataSources.code, sourceCode))
    .limit(1);

  if (!source) {
    throw new Error(`Unknown trade data source: ${sourceCode}`);
  }

  const [run] = await adminDb
    .insert(tradeIngestionRuns)
    .values({
      sourceCode,
      status: "running",
      parameters,
    })
    .returning();

  let insertedCount = 0;

  try {
    const validHs = await adminDb.select({ code: hsCodes.code, categoryId: hsCodes.categoryId }).from(hsCodes);
    const hsMap = new Map(validHs.map((h) => [h.code, h.categoryId]));

    for (const rec of records) {
      if (!hsMap.has(rec.hsCode)) continue;

      const avgUnitValue =
        rec.quantity && rec.quantity > 0 ? Number((rec.tradeValueUsd / rec.quantity).toFixed(4)) : null;

      await adminDb
        .insert(tradeStatistics)
        .values({
          sourceId: source.id,
          reporterCountryCode: rec.reporterCountryCode,
          partnerCountryCode: rec.partnerCountryCode || "WLD",
          categoryId: hsMap.get(rec.hsCode) ?? null,
          commoditySlug: rec.commoditySlug,
          commodityName: rec.commodityName,
          hsCode: rec.hsCode,
          direction: rec.direction,
          reportingYear: rec.reportingYear,
          reportingMonth: rec.reportingMonth,
          tradeValueUsd: String(rec.tradeValueUsd),
          quantity: rec.quantity != null ? String(rec.quantity) : null,
          unit: rec.unit,
          currency: rec.currency,
          avgUnitValueUsd: avgUnitValue != null ? String(avgUnitValue) : null,
          classification: rec.classification,
          sourceReference: rec.sourceReference,
          retrievedAt: new Date(),
          isSample: rec.isSample ?? false,
        })
        .onConflictDoUpdate({
          target: [
            tradeStatistics.sourceId,
            tradeStatistics.reporterCountryCode,
            tradeStatistics.partnerCountryCode,
            tradeStatistics.hsCode,
            tradeStatistics.direction,
            tradeStatistics.reportingYear,
            tradeStatistics.reportingMonth,
          ],
          set: {
            tradeValueUsd: String(rec.tradeValueUsd),
            quantity: rec.quantity != null ? String(rec.quantity) : null,
            avgUnitValueUsd: avgUnitValue != null ? String(avgUnitValue) : null,
            sourceReference: rec.sourceReference,
            retrievedAt: new Date(),
          },
        });
      insertedCount++;
    }

    await adminDb
      .update(tradeDataSources)
      .set({ lastRetrievedAt: new Date() })
      .where(eq(tradeDataSources.id, source.id));

    await adminDb
      .update(tradeIngestionRuns)
      .set({
        status: "succeeded",
        recordsProcessed: records.length,
        recordsInserted: insertedCount,
        completedAt: new Date(),
      })
      .where(eq(tradeIngestionRuns.id, run.id));

    return { runId: run.id, processed: records.length, inserted: insertedCount };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown ingestion error";
    await adminDb
      .update(tradeIngestionRuns)
      .set({
        status: "failed",
        errorMessage: message,
        completedAt: new Date(),
      })
      .where(eq(tradeIngestionRuns.id, run.id));
    throw err;
  }
}

export async function runConnectorIngestion(
  sourceCode: string,
  options: ConnectorFetchOptions
) {
  const connector = CONNECTORS[sourceCode];
  if (!connector) {
    throw new Error(`Connector not found: ${sourceCode}`);
  }
  const records = await connector.fetchRecords(options);
  return ingestTradeRecords(sourceCode, records, options as Record<string, unknown>);
}

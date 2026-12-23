import "dotenv/config";
import fs from "fs";
import { runConnectorIngestion, ingestTradeRecords } from "./service";
import { parseTradeCsv } from "./csv-parser";

async function main() {
  const args = process.argv.slice(2);
  const getArg = (name: string) => {
    const found = args.find((a) => a.startsWith(`--${name}=`));
    return found ? found.split("=")[1] : undefined;
  };

  const source = getArg("source") || "un_comtrade";
  const csvPath = getArg("csv");
  const country = getArg("country") || "IN";
  const year = getArg("year") ? Number(getArg("year")) : new Date().getFullYear() - 2;

  if (csvPath) {
    console.log(`Importing CSV ${csvPath} for source ${source}...`);
    const content = fs.readFileSync(csvPath, "utf-8");
    const { records, errors } = parseTradeCsv(content);
    if (errors.length) {
      console.warn(`Skipped ${errors.length} invalid rows:`, errors.slice(0, 5));
    }
    const result = await ingestTradeRecords(source, records, { csvPath });
    console.log("CSV ingestion completed:", result);
    return;
  }

  console.log(`Running live connector ${source} for country=${country}, year=${year}...`);
  const result = await runConnectorIngestion(source, { reporterCountryCode: country, year });
  console.log("Connector ingestion completed:", result);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Ingestion failed:", err.message || err);
    process.exit(1);
  });

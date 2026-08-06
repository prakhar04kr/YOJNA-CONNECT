import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../../data");

async function readJson(fileName) {
  const full = path.join(dataDir, fileName);
  const text = await fs.readFile(full, "utf8");
  const parsed = JSON.parse(text);
  return Array.isArray(parsed) ? parsed : parsed.schemes || [];
}

/**
 * Load curated central + state scheme catalogs shipped with the repo.
 * These are refreshed in-repo and applied every Sunday by the sync job.
 */
export async function loadCuratedSchemes({ includeCentral = true, includeState = true } = {}) {
  const schemes = [];

  if (includeCentral) {
    schemes.push(...(await readJson("central-schemes.json")));
  }
  if (includeState) {
    schemes.push(...(await readJson("state-schemes.json")));
  }

  return schemes;
}

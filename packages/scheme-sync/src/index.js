#!/usr/bin/env node
/**
 * Weekly scheme catalog sync — central + state.
 *
 * Usage:
 *   pnpm --filter @workspace/scheme-sync sync
 *   node packages/scheme-sync/src/index.js --dry-run
 *   node packages/scheme-sync/src/index.js --central-only
 *   node packages/scheme-sync/src/index.js --state-only
 *
 * Scheduled for Sunday 00:00 Asia/Kolkata via deploy/cron/weekly-scheme-sync.
 */
import { createPool } from "./db.js";
import { loadCuratedSchemes } from "./sources/curated.js";
import { loadRemoteFeed } from "./sources/remote.js";
import { loadDataGovInSchemes } from "./sources/dataGovIn.js";
import {
  ensureSyncSchema,
  upsertSchemes,
  startSyncRun,
  finishSyncRun,
} from "./upsert.js";

function parseArgs(argv) {
  return {
    dryRun: argv.includes("--dry-run"),
    centralOnly: argv.includes("--central-only"),
    stateOnly: argv.includes("--state-only"),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const started = Date.now();
  const pool = createPool();

  const sourceLabel = [
    "curated",
    process.env.SCHEME_FEED_URL ? "remote" : null,
    process.env.DATA_GOV_API_KEY ? "data.gov.in" : null,
  ]
    .filter(Boolean)
    .join("+");

  console.log(`[scheme-sync] starting (${sourceLabel})`);

  try {
    await ensureSyncSchema(pool);
    const runId = args.dryRun ? null : await startSyncRun(pool, sourceLabel);

    const schemes = [];

    schemes.push(
      ...(await loadCuratedSchemes({
        includeCentral: !args.stateOnly,
        includeState: !args.centralOnly,
      }))
    );

    try {
      const remote = await loadRemoteFeed();
      if (remote.length) {
        console.log(`[scheme-sync] remote feed: ${remote.length} rows`);
        schemes.push(...remote);
      }
    } catch (err) {
      console.warn("[scheme-sync] remote feed failed:", err.message);
    }

    try {
      const gov = await loadDataGovInSchemes();
      if (gov.length) {
        console.log(`[scheme-sync] data.gov.in: ${gov.length} rows`);
        schemes.push(...gov);
      }
    } catch (err) {
      console.warn("[scheme-sync] data.gov.in failed:", err.message);
    }

    // De-dupe by id (later sources win)
    const byId = new Map();
    for (const s of schemes) {
      const key = String(s.id || s.name || "").toLowerCase();
      if (!key) continue;
      byId.set(key, s);
    }
    const unique = [...byId.values()];
    console.log(`[scheme-sync] upserting ${unique.length} schemes`);

    const stats = await upsertSchemes(pool, unique, {
      dryRun: args.dryRun,
      source: sourceLabel,
    });

    if (runId) {
      const status = stats.errors > 0 ? "partial" : "ok";
      await finishSyncRun(pool, runId, stats, status);
    }

    const ms = Date.now() - started;
    console.log(
      `[scheme-sync] done in ${ms}ms — inserted=${stats.inserted} updated=${stats.updated} skipped=${stats.skipped} errors=${stats.errors}`
    );
    if (stats.errorSamples?.length) {
      console.warn("[scheme-sync] sample errors:", stats.errorSamples);
    }

    await pool.end();
    process.exit(stats.errors && !args.dryRun ? 1 : 0);
  } catch (err) {
    console.error("[scheme-sync] fatal:", err);
    try {
      await pool.end();
    } catch {
      /* ignore */
    }
    process.exit(1);
  }
}

main();

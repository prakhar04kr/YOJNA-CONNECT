import { normalizeScheme } from "./normalize.js";

const UPSERT_SQL = `
INSERT INTO schemes (
  id, name, name_hindi, ministry, age_groups, sectors, income_limit,
  categories, benefit, description, eligibility, documents, how_to_apply,
  official_link, deadline, terms_and_conditions, is_state, state, tags,
  popularity_score, is_active, source, last_synced_at
) VALUES (
  ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), ?,
  CAST(? AS JSON), ?, ?, CAST(? AS JSON), CAST(? AS JSON), ?,
  ?, ?, CAST(? AS JSON), ?, ?, CAST(? AS JSON),
  ?, ?, ?, NOW()
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  name_hindi = VALUES(name_hindi),
  ministry = VALUES(ministry),
  age_groups = VALUES(age_groups),
  sectors = VALUES(sectors),
  income_limit = VALUES(income_limit),
  categories = VALUES(categories),
  benefit = VALUES(benefit),
  description = VALUES(description),
  eligibility = VALUES(eligibility),
  documents = VALUES(documents),
  how_to_apply = VALUES(how_to_apply),
  official_link = VALUES(official_link),
  deadline = VALUES(deadline),
  terms_and_conditions = VALUES(terms_and_conditions),
  is_state = VALUES(is_state),
  state = VALUES(state),
  tags = VALUES(tags),
  popularity_score = VALUES(popularity_score),
  is_active = VALUES(is_active),
  source = VALUES(source),
  last_synced_at = NOW()
`;

export async function ensureSyncSchema(pool) {
  const [cols] = await pool.query(
    `SELECT COLUMN_NAME AS name
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'schemes'`
  );
  const names = new Set(cols.map((c) => c.name));

  if (!names.has("is_active")) {
    await pool.query(
      "ALTER TABLE schemes ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1"
    );
  }
  if (!names.has("source")) {
    await pool.query("ALTER TABLE schemes ADD COLUMN source VARCHAR(64) NULL");
  }
  if (!names.has("last_synced_at")) {
    await pool.query(
      "ALTER TABLE schemes ADD COLUMN last_synced_at DATETIME NULL"
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sync_runs (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      started_at DATETIME NOT NULL,
      finished_at DATETIME NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'running',
      source VARCHAR(128) NOT NULL,
      inserted_count INT NOT NULL DEFAULT 0,
      updated_count INT NOT NULL DEFAULT 0,
      skipped_count INT NOT NULL DEFAULT 0,
      error_count INT NOT NULL DEFAULT 0,
      details JSON NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

export async function upsertSchemes(pool, records, { dryRun = false, source = "curated" } = {}) {
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let errors = 0;
  const errorSamples = [];

  for (const raw of records) {
    try {
      const row = normalizeScheme(raw, {
        defaultIsState: Boolean(raw?.state),
        defaultSource: source,
      });

      if (dryRun) {
        skipped += 1;
        continue;
      }

      const [existing] = await pool.query(
        "SELECT id FROM schemes WHERE id = ? LIMIT 1",
        [row.id]
      );

      await pool.query(UPSERT_SQL, [
        row.id,
        row.name,
        row.name_hindi,
        row.ministry,
        JSON.stringify(row.age_groups),
        JSON.stringify(row.sectors),
        row.income_limit,
        JSON.stringify(row.categories),
        row.benefit,
        row.description,
        JSON.stringify(row.eligibility),
        JSON.stringify(row.documents),
        row.how_to_apply,
        row.official_link,
        row.deadline,
        JSON.stringify(row.terms_and_conditions),
        row.is_state,
        row.state,
        JSON.stringify(row.tags),
        row.popularity_score,
        row.is_active,
        row.source,
      ]);

      if (existing.length) updated += 1;
      else inserted += 1;
    } catch (err) {
      errors += 1;
      if (errorSamples.length < 10) {
        errorSamples.push({
          id: raw?.id || raw?.name || "unknown",
          message: err?.message ?? String(err),
        });
      }
    }
  }

  return { inserted, updated, skipped, errors, errorSamples };
}

export async function startSyncRun(pool, source) {
  const [result] = await pool.query(
    `INSERT INTO sync_runs (started_at, status, source) VALUES (NOW(), 'running', ?)`,
    [source]
  );
  return result.insertId;
}

export async function finishSyncRun(pool, runId, stats, status = "ok") {
  await pool.query(
    `UPDATE sync_runs
     SET finished_at = NOW(),
         status = ?,
         inserted_count = ?,
         updated_count = ?,
         skipped_count = ?,
         error_count = ?,
         details = CAST(? AS JSON)
     WHERE id = ?`,
    [
      status,
      stats.inserted || 0,
      stats.updated || 0,
      stats.skipped || 0,
      stats.errors || 0,
      JSON.stringify({ errorSamples: stats.errorSamples || [] }),
      runId,
    ]
  );
}

import { pool } from "../config/database.js";

async function columnExists(table, column) {
  const [rows] = await pool.query(
    `SELECT 1 AS ok
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?
     LIMIT 1`,
    [table, column]
  );
  return rows.length > 0;
}

async function indexExists(table, indexName) {
  const [rows] = await pool.query(
    `SELECT 1 AS ok
     FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND INDEX_NAME = ?
     LIMIT 1`,
    [table, indexName]
  );
  return rows.length > 0;
}

/**
 * Lightweight, idempotent schema upgrades for indexes + sync metadata.
 * Keeps the API scalable without a heavy migration framework.
 */
export async function ensureSchema() {
  if (!(await columnExists("schemes", "is_active"))) {
    await pool.query(
      "ALTER TABLE schemes ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1"
    );
  }
  if (!(await columnExists("schemes", "source"))) {
    await pool.query(
      "ALTER TABLE schemes ADD COLUMN source VARCHAR(64) NULL"
    );
  }
  if (!(await columnExists("schemes", "last_synced_at"))) {
    await pool.query(
      "ALTER TABLE schemes ADD COLUMN last_synced_at DATETIME NULL"
    );
  }

  const safeIndex = async (name, sql) => {
    if (await indexExists("schemes", name) || await indexExists("sectors", name)) {
      return;
    }
    try {
      await pool.query(sql);
    } catch (err) {
      console.warn(`Index ${name} skipped:`, err?.message ?? err);
    }
  };

  await safeIndex(
    "idx_schemes_state_pop",
    "CREATE INDEX idx_schemes_state_pop ON schemes (is_state, popularity_score)"
  );
  await safeIndex(
    "idx_schemes_active_pop",
    "CREATE INDEX idx_schemes_active_pop ON schemes (is_active, popularity_score)"
  );
  await safeIndex(
    "idx_schemes_income",
    "CREATE INDEX idx_schemes_income ON schemes (income_limit)"
  );
  await safeIndex(
    "idx_schemes_state_name",
    "CREATE INDEX idx_schemes_state_name ON schemes (state)"
  );
  await safeIndex(
    "uq_sectors_sector_id",
    "CREATE UNIQUE INDEX uq_sectors_sector_id ON sectors (sector_id)"
  );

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

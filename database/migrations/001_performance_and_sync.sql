-- Performance + sync metadata upgrades (idempotent via setup/sync ensureSchema).
-- Applied automatically by backend boot and scheme-sync; kept here for ops reference.

ALTER TABLE schemes
  ADD COLUMN IF NOT EXISTS is_active TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS source VARCHAR(64) NULL,
  ADD COLUMN IF NOT EXISTS last_synced_at DATETIME NULL;

-- MySQL < 8.0.12 may not support IF NOT EXISTS on columns; use ensureSchema.js instead.

CREATE INDEX idx_schemes_state_pop ON schemes (is_state, popularity_score);
CREATE INDEX idx_schemes_active_pop ON schemes (is_active, popularity_score);
CREATE INDEX idx_schemes_income ON schemes (income_limit);
CREATE INDEX idx_schemes_state_name ON schemes (state);
CREATE UNIQUE INDEX uq_sectors_sector_id ON sectors (sector_id);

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

import { pool } from "../config/database.js";
import { cache } from "../utils/cache.js";
import {
  SCHEME_CARD_COLUMNS,
  SCHEME_DETAIL_COLUMNS,
  toSchemeDto,
  toSchemeCardDto,
} from "../utils/mappers.js";

async function resolveSectorSlug(sector) {
  const value = String(sector);
  if (!/^\d+$/.test(value)) return value;

  const cacheKey = `sector-id:${value}`;
  return cache.getOrSet(cacheKey, async () => {
    const [rows] = await pool.query(
      "SELECT sector_id FROM sectors WHERE id = ? LIMIT 1",
      [value]
    );
    return rows.length ? rows[0].sector_id : value;
  }, 300_000);
}

function buildIncomeFilter(incomeLimit) {
  const n = Number(incomeLimit);
  if (Number.isNaN(n)) return null;

  if (n <= 100000) {
    return {
      clause: "(income_limit IS NULL OR income_limit >= ?)",
      params: [100000],
    };
  }
  if (n <= 300000) {
    return {
      clause: "(income_limit IS NULL OR income_limit >= ?)",
      params: [300000],
    };
  }
  return {
    clause: "(income_limit IS NULL OR income_limit >= ?)",
    params: [800000],
  };
}

function parsePagination(query, { defaultLimit = 50, maxLimit = 100 } = {}) {
  const limit = Math.max(
    1,
    Math.min(Number(query.limit) || defaultLimit, maxLimit)
  );
  const offset = Math.max(0, Number(query.offset) || 0);
  return { limit, offset };
}

async function buildSchemeFilters(query) {
  const { ageGroup, sector, incomeLimit, isState, state, search, category } =
    query;

  const whereParts = ["(is_active IS NULL OR is_active = 1)"];
  const params = [];

  if (typeof isState !== "undefined") {
    const v = String(isState);
    whereParts.push("is_state = ?");
    params.push(v === "true" || v === "1" ? 1 : 0);
  }

  if (state) {
    whereParts.push("state = ?");
    params.push(String(state));
  }

  if (ageGroup) {
    whereParts.push("JSON_CONTAINS(age_groups, JSON_QUOTE(?))");
    params.push(String(ageGroup));
  }

  if (sector) {
    const sectorSlug = await resolveSectorSlug(sector);
    whereParts.push("JSON_CONTAINS(sectors, JSON_QUOTE(?))");
    params.push(sectorSlug);
  }

  if (category) {
    whereParts.push("JSON_CONTAINS(categories, JSON_QUOTE(?))");
    params.push(String(category));
  }

  if (incomeLimit) {
    const incomeFilter = buildIncomeFilter(incomeLimit);
    if (incomeFilter) {
      whereParts.push(incomeFilter.clause);
      params.push(...incomeFilter.params);
    }
  }

  if (search) {
    whereParts.push(
      "(name LIKE ? OR name_hindi LIKE ? OR ministry LIKE ? OR CAST(tags AS CHAR) LIKE ?)"
    );
    const s = `%${String(search)}%`;
    params.push(s, s, s, s);
  }

  return {
    whereSql: `WHERE ${whereParts.join(" AND ")}`,
    params,
  };
}

export async function getSchemeById(req, res) {
  const cacheKey = `scheme:${req.params.id}`;
  const scheme = await cache.getOrSet(
    cacheKey,
    async () => {
      const [rows] = await pool.query(
        `SELECT ${SCHEME_DETAIL_COLUMNS} FROM schemes WHERE id = ? AND (is_active IS NULL OR is_active = 1) LIMIT 1`,
        [req.params.id]
      );
      if (!rows.length) return null;
      return toSchemeDto(rows[0], { includeDetail: true });
    },
    120_000
  );

  if (!scheme) {
    return res.status(404).json({ message: "Scheme not found" });
  }
  return res.json(scheme);
}

export async function listSchemes(req, res) {
  const { limit, offset } = parsePagination(req.query);
  const { whereSql, params } = await buildSchemeFilters(req.query);

  const cacheKey = `schemes:${JSON.stringify({ ...req.query, limit, offset })}`;
  const payload = await cache.getOrSet(
    cacheKey,
    async () => {
      const [rows] = await pool.query(
        `SELECT ${SCHEME_CARD_COLUMNS}
         FROM schemes
         ${whereSql}
         ORDER BY popularity_score DESC, name ASC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );
      return rows.map(toSchemeCardDto);
    },
    45_000
  );

  return res.json(payload);
}

export async function getPopularSchemes(req, res) {
  const lim = Math.max(1, Math.min(Number(req.query.limit) || 6, 50));
  const ageGroup = req.query.ageGroup ? String(req.query.ageGroup) : "";

  const cacheKey = `popular:${ageGroup}:${lim}`;
  const payload = await cache.getOrSet(
    cacheKey,
    async () => {
      const whereParts = ["(is_active IS NULL OR is_active = 1)"];
      const params = [];
      if (ageGroup) {
        whereParts.push("JSON_CONTAINS(age_groups, JSON_QUOTE(?))");
        params.push(ageGroup);
      }
      const [rows] = await pool.query(
        `SELECT ${SCHEME_CARD_COLUMNS}
         FROM schemes
         WHERE ${whereParts.join(" AND ")}
         ORDER BY popularity_score DESC
         LIMIT ?`,
        [...params, lim]
      );
      return rows.map(toSchemeCardDto);
    },
    60_000
  );

  return res.json(payload);
}

export async function getSchemesStats(req, res) {
  const payload = await cache.getOrSet(
    "schemes:stats",
    async () => {
      const [[row]] = await pool.query(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN is_state = 0 THEN 1 ELSE 0 END) AS centralSchemes,
          SUM(CASE WHEN is_state = 1 THEN 1 ELSE 0 END) AS stateSchemes
        FROM schemes
        WHERE (is_active IS NULL OR is_active = 1)
      `);

      return {
        total: Number(row.total) || 0,
        centralSchemes: Number(row.centralSchemes) || 0,
        stateSchemes: Number(row.stateSchemes) || 0,
        byAgeGroup: {},
        bySector: {},
      };
    },
    60_000
  );

  return res.json(payload);
}

export async function getRelatedSchemes(req, res) {
  const id = req.params.id;
  const cacheKey = `related:${id}`;

  const payload = await cache.getOrSet(
    cacheKey,
    async () => {
      const [sourceRows] = await pool.query(
        `SELECT sectors, is_state, state FROM schemes WHERE id = ? LIMIT 1`,
        [id]
      );
      if (!sourceRows.length) return [];

      const source = sourceRows[0];
      let sectors = source.sectors;
      if (typeof sectors === "string") {
        try {
          sectors = JSON.parse(sectors);
        } catch {
          sectors = [];
        }
      }
      if (!Array.isArray(sectors)) sectors = [];

      const params = [id];
      let sql = `
        SELECT ${SCHEME_CARD_COLUMNS}
        FROM schemes
        WHERE id != ?
          AND (is_active IS NULL OR is_active = 1)
      `;

      if (sectors.length) {
        const overlap = sectors
          .slice(0, 5)
          .map(() => "JSON_CONTAINS(sectors, JSON_QUOTE(?))")
          .join(" OR ");
        sql += ` AND (${overlap})`;
        params.push(...sectors.slice(0, 5));
      }

      sql += ` ORDER BY popularity_score DESC LIMIT 6`;

      const [rows] = await pool.query(sql, params);
      if (rows.length) return rows.map(toSchemeCardDto);

      // Fallback: top schemes excluding current
      const [fallback] = await pool.query(
        `SELECT ${SCHEME_CARD_COLUMNS}
         FROM schemes
         WHERE id != ? AND (is_active IS NULL OR is_active = 1)
         ORDER BY popularity_score DESC
         LIMIT 6`,
        [id]
      );
      return fallback.map(toSchemeCardDto);
    },
    120_000
  );

  return res.json(payload);
}

/** Bust caches after weekly sync (called via internal hook or process restart). */
export function clearSchemeCaches() {
  cache.clear();
}

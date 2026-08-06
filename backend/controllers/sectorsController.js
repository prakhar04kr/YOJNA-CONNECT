import { pool } from "../config/database.js";
import { parseField } from "../utils/parseFields.js";
import { cache } from "../utils/cache.js";

function mapSectorRow(row) {
  return {
    id: row.sector_id,
    name: row.name,
    nameHindi: row.name_hindi,
    ageGroups: parseField(row.age_groups),
    icon: row.icon,
  };
}

export async function listSectors(req, res) {
  const ageGroup = req.query.ageGroup ? String(req.query.ageGroup) : "";
  const cacheKey = `sectors:${ageGroup || "all"}`;

  const payload = await cache.getOrSet(
    cacheKey,
    async () => {
      let sql = "SELECT id, sector_id, name, name_hindi, age_groups, icon FROM sectors";
      const params = [];

      if (ageGroup) {
        sql += " WHERE JSON_CONTAINS(age_groups, JSON_QUOTE(?))";
        params.push(ageGroup);
      }

      sql += " ORDER BY name";
      const [rows] = await pool.query(sql, params);
      return rows.map(mapSectorRow);
    },
    300_000
  );

  return res.json(payload);
}

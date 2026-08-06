import { pingDatabase } from "../config/database.js";

export async function healthCheck(_req, res) {
  try {
    await pingDatabase();
    res.json({ status: "ok", database: "mysql", databaseOk: true });
  } catch (err) {
    res.status(503).json({
      status: "degraded",
      database: "mysql",
      databaseOk: false,
      message: err?.message ?? "database unreachable",
    });
  }
}

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import apiRoutes from "./routes/index.js";
import {
  asyncHandler,
  errorHandler,
  notFoundHandler,
  securityHeaders,
} from "./middleware/errors.js";
import { ensureSchema } from "./utils/ensureSchema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config();

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.disable("x-powered-by");
app.use(securityHeaders);
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/api", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  try {
    await ensureSchema();
  } catch (err) {
    console.warn("Schema ensure skipped/failed:", err?.message ?? err);
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received — shutting down`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

start().catch((err) => {
  console.error("Failed to start:", err);
  process.exit(1);
});

export default app;

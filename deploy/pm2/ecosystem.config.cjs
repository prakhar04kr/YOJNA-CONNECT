/**
 * PM2 process file for Yojna Connect (production).
 * Mirrors the usual DigitalOcean droplet process manager setup.
 *
 * Usage (from repo root):
 *   pm2 start deploy/pm2/ecosystem.config.cjs
 *   pm2 save
 *   pm2 startup
 */

const path = require("path");

const root = path.resolve(__dirname, "../..");

module.exports = {
  apps: [
    {
      name: "yojna-connect-api",
      cwd: path.join(root, "backend"),
      script: "server.js",
      interpreter: "node",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
      },
      // backend/.env is loaded by dotenv inside server.js
      error_file: path.join(root, "logs/api-error.log"),
      out_file: path.join(root, "logs/api-out.log"),
      time: true,
    },
  ],
};

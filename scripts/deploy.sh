#!/usr/bin/env bash
# Redeploy Yojna Connect on an already-provisioned VM (DigitalOcean or GCP).
# Run from the repo root as the app user (not necessarily root).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "==> Pulling latest code"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git pull --ff-only || true
fi

echo "==> Installing dependencies"
corepack enable >/dev/null 2>&1 || true
pnpm install --no-frozen-lockfile

echo "==> Building frontend"
pnpm frontend:build

echo "==> Syncing scheme catalog (central + state)"
mkdir -p logs
pnpm sync:schemes || true

echo "==> Restarting API (PM2)"
if pm2 describe yojna-connect-api >/dev/null 2>&1; then
  pm2 restart yojna-connect-api --update-env
else
  pm2 start deploy/pm2/ecosystem.config.cjs
fi
pm2 save

echo "==> Reloading nginx"
if command -v nginx >/dev/null 2>&1; then
  sudo nginx -t && sudo systemctl reload nginx
fi

echo "==> Health check"
sleep 1
curl -fsS "http://127.0.0.1:3000/api/healthz" && echo || {
  echo "WARNING: API health check failed — check: pm2 logs yojna-connect-api"
  exit 1
}

echo "Deploy complete."

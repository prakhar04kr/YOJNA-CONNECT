#!/usr/bin/env bash
# =============================================================================
# Yojna Connect — fresh Ubuntu VM bootstrap (Google Cloud Compute Engine)
#
# Replicates the usual DigitalOcean droplet stack on a new GCP VM:
#   Node.js 20 + pnpm + MySQL 8 + nginx + PM2
#
# Usage (on the VM, as a user with sudo):
#   curl -fsSL https://raw.githubusercontent.com/prakhar04kr/YOJNA-CONNECT/main/deploy/gcp/setup-vm.sh | bash
#   # or, after cloning:
#   bash deploy/gcp/setup-vm.sh
#
# Optional env vars before running:
#   APP_DIR=/opt/yojna-connect     # install path (default: ~/yojna-connect)
#   GIT_REPO=https://github.com/prakhar04kr/YOJNA-CONNECT.git
#   GIT_BRANCH=main
#   DB_NAME=yojanaconnect
#   DB_USER=yojna
#   DB_PASSWORD=...                # if unset, a random password is generated
#   SKIP_CLONE=1                   # use current repo instead of cloning
# =============================================================================
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive

APP_DIR="${APP_DIR:-$HOME/yojna-connect}"
GIT_REPO="${GIT_REPO:-https://github.com/prakhar04kr/YOJNA-CONNECT.git}"
GIT_BRANCH="${GIT_BRANCH:-main}"
DB_NAME="${DB_NAME:-yojanaconnect}"
DB_USER="${DB_USER:-yojna}"
DB_PASSWORD="${DB_PASSWORD:-}"
SKIP_CLONE="${SKIP_CLONE:-0}"

log() { printf '\n\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\n\033[1;31mERROR:\033[0m %s\n' "$*" >&2; exit 1; }

if [[ "$(id -u)" -eq 0 ]]; then
  die "Run this script as a normal user with sudo (not as root)."
fi

if ! command -v sudo >/dev/null 2>&1; then
  die "sudo is required"
fi

# ---------------------------------------------------------------------------
# Packages
# ---------------------------------------------------------------------------
log "Updating apt and installing base packages"
sudo apt-get update -y
sudo apt-get install -y \
  ca-certificates curl gnupg git build-essential \
  nginx mysql-server ufw

log "Installing Node.js 20"
if ! command -v node >/dev/null 2>&1 || [[ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
node -v
npm -v

log "Enabling pnpm via corepack"
sudo corepack enable
corepack prepare pnpm@9 --activate
pnpm -v

log "Installing PM2 globally"
sudo npm install -g pm2

# ---------------------------------------------------------------------------
# Application source
# ---------------------------------------------------------------------------
if [[ "$SKIP_CLONE" == "1" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  APP_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
  log "Using existing repo at $APP_DIR"
else
  log "Cloning $GIT_REPO ($GIT_BRANCH) into $APP_DIR"
  if [[ -d "$APP_DIR/.git" ]]; then
    git -C "$APP_DIR" fetch origin
    git -C "$APP_DIR" checkout "$GIT_BRANCH"
    git -C "$APP_DIR" pull --ff-only origin "$GIT_BRANCH" || true
  else
    sudo mkdir -p "$(dirname "$APP_DIR")"
    sudo chown -R "$USER:$USER" "$(dirname "$APP_DIR")"
    git clone --branch "$GIT_BRANCH" "$GIT_REPO" "$APP_DIR"
  fi
fi

cd "$APP_DIR"
mkdir -p logs

# ---------------------------------------------------------------------------
# MySQL (same local DB pattern as DigitalOcean droplet)
# ---------------------------------------------------------------------------
log "Starting MySQL"
sudo systemctl enable --now mysql

if [[ -z "$DB_PASSWORD" ]]; then
  DB_PASSWORD="$(openssl rand -base64 24 | tr -d '/+=' | head -c 24)"
  log "Generated DB password (saved into backend/.env)"
fi

log "Creating database and user"
sudo mysql <<SQL
CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASSWORD}';
CREATE USER IF NOT EXISTS '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASSWORD}';
ALTER USER '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASSWORD}';
ALTER USER '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASSWORD}';
GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'localhost';
GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'127.0.0.1';
FLUSH PRIVILEGES;
SQL

log "Importing schema and seed data"
mysql -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/yojanaconnect.sql

# ---------------------------------------------------------------------------
# App env + build
# ---------------------------------------------------------------------------
log "Writing backend/.env"
cat > backend/.env <<EOF
PORT=3000
NODE_ENV=production
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=${DB_USER}
DB_PASSWORD=${DB_PASSWORD}
DB_NAME=${DB_NAME}
EOF
chmod 600 backend/.env

log "Installing npm packages and building frontend"
pnpm install --no-frozen-lockfile
pnpm frontend:build

# ---------------------------------------------------------------------------
# nginx (static SPA + /api reverse proxy — DO-style single host)
# ---------------------------------------------------------------------------
log "Configuring nginx"
CONF_SRC="$APP_DIR/deploy/nginx/yojna-connect.conf"
CONF_TMP="$(mktemp)"
sed "s|APP_ROOT|${APP_DIR}|g" "$CONF_SRC" > "$CONF_TMP"
sudo cp "$CONF_TMP" /etc/nginx/sites-available/yojna-connect
rm -f "$CONF_TMP"
sudo ln -sf /etc/nginx/sites-available/yojna-connect /etc/nginx/sites-enabled/yojna-connect
sudo rm -f /etc/nginx/sites-enabled/default
# Allow nginx (www-data) to traverse the app user's home into frontend/dist
chmod 755 "$HOME" || true
chmod -R a+rX "$APP_DIR/frontend/dist" || true
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx

# ---------------------------------------------------------------------------
# PM2 process (keeps API up across reboots, like on DO)
# ---------------------------------------------------------------------------
log "Starting API with PM2"
pm2 delete yojna-connect-api >/dev/null 2>&1 || true
pm2 start deploy/pm2/ecosystem.config.cjs
pm2 save
# Generate startup unit for this user
sudo env PATH="$PATH" pm2 startup systemd -u "$USER" --hp "$HOME" | tail -n 1 | bash || true

# ---------------------------------------------------------------------------
# Initial + weekly Sunday 00:00 IST scheme sync (central + state)
# ---------------------------------------------------------------------------
log "Importing curated central + state schemes"
pnpm sync:schemes || true
log "Installing Sunday 12:00 AM IST weekly sync cron"
bash deploy/cron/install-weekly-sync.sh || true

# ---------------------------------------------------------------------------
# Host firewall (UFW). Also open ports in GCP VPC firewall — see README.
# ---------------------------------------------------------------------------
log "Configuring UFW (allow SSH + HTTP/HTTPS)"
sudo ufw allow OpenSSH >/dev/null || true
sudo ufw allow 'Nginx Full' >/dev/null || true
sudo ufw --force enable || true

# ---------------------------------------------------------------------------
# Verify
# ---------------------------------------------------------------------------
log "Verifying health endpoints"
sleep 2
curl -fsS "http://127.0.0.1:3000/api/healthz" && echo
curl -fsS "http://127.0.0.1/api/healthz" && echo

EXTERNAL_IP="$(curl -fsS -H 'Metadata-Flavor: Google' \
  http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip 2>/dev/null || true)"

cat <<MSG

==============================================================================
Yojna Connect is running on this GCP VM (same stack as a DigitalOcean droplet).

  App dir:     $APP_DIR
  Frontend:    http://<VM_EXTERNAL_IP>/
  API health:  http://<VM_EXTERNAL_IP>/api/healthz
  Process:     pm2 status
  Logs:        pm2 logs yojna-connect-api
  Redeploy:    bash scripts/deploy.sh
  Scheme sync: pnpm sync:schemes  (auto: Sunday 00:00 IST)

$(if [[ -n "$EXTERNAL_IP" ]]; then echo "  Detected external IP: http://${EXTERNAL_IP}/"; fi)

IMPORTANT — Google Cloud VPC firewall:
  Create an ingress rule allowing tcp:80 (and tcp:443 if you add TLS)
  to this VM's network tags / service account. UFW alone is not enough.

DB credentials are in: $APP_DIR/backend/.env  (mode 600)
==============================================================================
MSG

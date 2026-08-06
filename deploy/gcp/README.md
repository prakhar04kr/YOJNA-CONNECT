# Deploy Yojna Connect on a Google Cloud VM

This guide recreates the same single-server layout used on a DigitalOcean droplet:

| Layer | Role |
|-------|------|
| **nginx** (port 80) | Serves `frontend/dist` and proxies `/api` → Node |
| **Node/Express** (port 3000) | REST API, managed by **PM2** |
| **MySQL 8** (localhost) | Schema + seed from `database/yojanaconnect.sql` |

The frontend already calls relative `/api/...` URLs, so one public IP/hostname works without CORS changes.

## 1. Create a fresh GCP VM

1. In [Google Cloud Console](https://console.cloud.google.com/) → **Compute Engine** → **VM instances** → **Create**.
2. Recommended defaults for this app:
   - **OS**: Ubuntu 22.04 LTS or 24.04 LTS
   - **Machine type**: `e2-small` or larger
   - **Disk**: ≥ 20 GB
   - **Networking**: assign an external IP
3. Under **Firewall**, check **Allow HTTP traffic** (and HTTPS if you will terminate TLS later).  
   If you skipped that, create a VPC firewall rule allowing ingress `tcp:80` (and `443`) to the VM.

SSH into the VM:

```bash
gcloud compute ssh YOUR_VM_NAME --zone=YOUR_ZONE
```

## 2. One-command bootstrap

On the VM:

```bash
sudo apt-get update -y && sudo apt-get install -y git
git clone https://github.com/prakhar04kr/YOJNA-CONNECT.git ~/yojna-connect
cd ~/yojna-connect
bash deploy/gcp/setup-vm.sh
```

Or, if the repo is already on the VM:

```bash
cd /path/to/YOJNA-CONNECT
SKIP_CLONE=1 bash deploy/gcp/setup-vm.sh
```

The script installs Node 20, pnpm, MySQL, nginx, and PM2; imports the database; builds the frontend; and starts the API.

Optional overrides:

```bash
DB_PASSWORD='your-strong-password' \
APP_DIR="$HOME/yojna-connect" \
bash deploy/gcp/setup-vm.sh
```

## 3. Open the app

```text
http://<VM_EXTERNAL_IP>/
http://<VM_EXTERNAL_IP>/api/healthz
```

If the page does not load, check:

1. GCP VPC firewall allows `tcp:80`
2. `sudo ufw status` shows Nginx / 80 allowed
3. `pm2 status` shows `yojna-connect-api` online
4. `curl -i http://127.0.0.1/api/healthz` on the VM

## 4. Day-2 operations (same as on DigitalOcean)

| Task | Command |
|------|---------|
| API status | `pm2 status` |
| API logs | `pm2 logs yojna-connect-api` |
| Restart API | `pm2 restart yojna-connect-api` |
| Pull + rebuild + restart | `bash scripts/deploy.sh` |
| Sync schemes now | `pnpm sync:schemes` |
| Weekly cron (Sun 00:00 IST) | `bash deploy/cron/install-weekly-sync.sh` |
| nginx reload | `sudo nginx -t && sudo systemctl reload nginx` |
| DB login | credentials in `backend/.env` |

## 5. Moving data from DigitalOcean

If you already have production MySQL data on the droplet:

```bash
# On DigitalOcean
mysqldump -u root -p yojanaconnect > yojanaconnect.dump.sql

# Copy to GCP VM, then:
mysql -u yojna -p yojanaconnect < yojanaconnect.dump.sql
pm2 restart yojna-connect-api
```

Copy any secrets (DB password, etc.) into `backend/.env` on the new VM — same file layout as before.

## 6. Optional: HTTPS with Let’s Encrypt

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your.domain.com
```

Point your DNS A record at the VM external IP first, and allow `tcp:443` in the GCP firewall.

## Files in this folder

| Path | Purpose |
|------|---------|
| `setup-vm.sh` | Fresh Ubuntu/GCP VM installer |
| `env.backend.example` | Sample `backend/.env` for production |
| `../nginx/yojna-connect.conf` | nginx site template |
| `../pm2/ecosystem.config.cjs` | PM2 process definition |
| `../../scripts/deploy.sh` | Redeploy after code updates |

#!/usr/bin/env bash
# Install Sunday 12:00 AM IST weekly scheme sync into the current user's crontab.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
mkdir -p "$ROOT/logs"

JOB="0 0 * * 0 cd ${ROOT} && /usr/bin/flock -n /tmp/yojna-scheme-sync.lock -c 'corepack enable >/dev/null 2>&1; pnpm --filter @workspace/scheme-sync sync >> ${ROOT}/logs/scheme-sync.log 2>&1'"

EXISTING="$(crontab -l 2>/dev/null || true)"
FILTERED="$(printf '%s\n' "$EXISTING" | grep -v 'yojna-scheme-sync' | grep -v 'scheme-sync sync' | grep -v '^CRON_TZ=Asia/Kolkata$' || true)"

{
  printf '%s\n' "$FILTERED"
  echo "CRON_TZ=Asia/Kolkata"
  echo "$JOB"
} | awk 'NF' | crontab -

echo "Installed weekly scheme sync (Sunday 00:00 Asia/Kolkata)"
echo "Verify with: crontab -l"
echo "Manual run:  cd $ROOT && pnpm sync:schemes"

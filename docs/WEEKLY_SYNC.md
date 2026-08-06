# Weekly scheme database sync

Yojna Connect refreshes **central and state** government schemes every **Sunday at 12:00 AM IST**.

## Is it possible?

Yes. The app keeps the same UI/API behaviour. A separate lightweight job (`@workspace/scheme-sync`) upserts scheme rows into MySQL. The Express API stays a fast read layer with caching, pagination, and indexes.

```
Sunday 00:00 IST (cron)
        │
        ▼
@workspace/scheme-sync
  ├─ curated central JSON
  ├─ curated state JSON
  ├─ optional SCHEME_FEED_URL
  └─ optional data.gov.in (API key)
        │
        ▼
MySQL schemes table (UPSERT)
        │
        ▼
Express API (unchanged routes) → React frontend
```

## Manual sync

```bash
pnpm sync:schemes
pnpm sync:schemes:dry   # validate without writing
```

## Install the Sunday schedule (on the VM)

```bash
bash deploy/cron/install-weekly-sync.sh
crontab -l   # should show: 0 0 * * 0 ... scheme-sync
```

Logs: `logs/scheme-sync.log`

## Optional live feeds

| Env var | Purpose |
|---------|---------|
| `SCHEME_FEED_URL` | HTTPS JSON array (or `{ "schemes": [...] }`) you control |
| `DATA_GOV_API_KEY` | data.gov.in API key |
| `DATA_GOV_RESOURCE_ID` | Resource id to pull |
| `DATA_GOV_LIMIT` | Max rows (default 1000) |

Official myScheme bulk API access requires government onboarding (APISetu / NeGD). Until then, keep curated catalogs updated in:

- `packages/scheme-sync/data/central-schemes.json`
- `packages/scheme-sync/data/state-schemes.json`

## Backend efficiency changes

- CamelCase DTOs matching the frontend contract
- List endpoints select card columns only (no LONGTEXT bodies)
- Pagination (`limit` / `offset`, default 50)
- In-memory TTL cache for stats, popular, sectors, scheme detail
- Single-query stats; related schemes prefer shared sectors
- Connection pool tuning + graceful shutdown
- Indexes on `is_state`, `popularity_score`, `income_limit`, `state`
- Debug route removed from production API

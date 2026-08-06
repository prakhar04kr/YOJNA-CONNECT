# Yojna Connect

A civic technology platform that helps Indian citizens discover central and state government welfare schemes based on age, income, and sector.

## Overview

Yojna Connect bridges the gap between citizens and government benefits. Users select their age group, browse filtered schemes, read eligibility details, and find application steps — all in one place. The platform supports English and Hindi.

## Features

- **Age-based discovery** — Personalized scheme lists for teens, young adults, middle-aged users, and senior citizens
- **Search and filters** — Filter by sector, income limit, and keywords across central and state programs
- **Scheme details** — Eligibility, required documents, application steps, deadlines, and official links
- **Popular schemes** — Surface high-impact programs relevant to each age group
- **Scheme guide** — Built-in help assistant with quick answers on common welfare programs
- **Bilingual UI** — English and Hindi interface support
- **REST API** — Backend endpoints for schemes, sectors, and platform statistics

## Project Structure

```
yojna-connect/
├── frontend/     React + TypeScript + Vite
├── backend/      Node.js + Express + MySQL
├── database/     SQL schema and seed data
└── docs/         Setup and configuration guides
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- MySQL 8+

## Quick Start

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Set up the database**

   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS yojanaconnect;"
   mysql -u root -p yojanaconnect < database/yojanaconnect.sql
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

   Update `backend/.env` with your MySQL credentials.

4. **Start development servers**

   ```bash
   pnpm dev
   ```

   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start frontend and backend concurrently |
| `pnpm frontend` | Start frontend only |
| `pnpm backend` | Start backend only |
| `pnpm build` | Typecheck and build all packages |
| `pnpm typecheck` | Run TypeScript checks |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/healthz` | Health check |
| `GET` | `/api/schemes` | List schemes (supports age, sector, income, search filters) |
| `GET` | `/api/schemes/:id` | Get scheme details |
| `GET` | `/api/schemes/:id/related` | Get related schemes |
| `GET` | `/api/schemes/stats` | Platform statistics |
| `GET` | `/api/schemes/popular` | Popular schemes by age group |
| `GET` | `/api/sectors` | List available sectors |

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, TypeScript, Vite, Tailwind CSS, TanStack Query, Wouter |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Tooling | pnpm workspaces, TypeScript |

## Production Build

```bash
pnpm build
```

Frontend output is written to `frontend/dist`.

## Weekly scheme updates

Central and state schemes sync every **Sunday at 12:00 AM IST**.

```bash
pnpm sync:schemes
bash deploy/cron/install-weekly-sync.sh
```

See [docs/WEEKLY_SYNC.md](docs/WEEKLY_SYNC.md).

## Cloud VM deploy (Google Cloud)

Same single-server layout as a DigitalOcean droplet (nginx + PM2 + MySQL):

```bash
bash deploy/gcp/setup-vm.sh
```

See [deploy/gcp/README.md](deploy/gcp/README.md).

## Documentation

See [docs/SETUP.md](docs/SETUP.md) for detailed setup instructions.

## Author

**Prakhar Kumar** — Computer Science & Engineering student at Sathyabama Institute of Science and Technology, Chennai.

- GitHub: [@prakhar04kr](https://github.com/prakhar04kr)
- LinkedIn: [Prakhar Kumar](https://in.linkedin.com/in/prakhar-kumar-7512aa311)

## License

MIT

# Yojana Connect

An intelligent platform for discovering government welfare schemes in India.

## Project Structure

```
YOJNACONNECT/
├── frontend/     React + TypeScript + Vite
├── backend/      Node.js + Express + MySQL
├── database/     SQL schema and seed data
└── docs/         Documentation
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- MySQL 8+

## Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Import the database:

   ```bash
   mysql -u root -p yojanaconnect < database/yojanaconnect.sql
   ```

3. Configure environment variables:

   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

4. Start development servers:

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

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, TanStack Query
- **Backend:** Node.js, Express.js, MySQL
- **Database:** MySQL

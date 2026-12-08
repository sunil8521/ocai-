# OCAI Awards 2026

A full-stack web application for browsing OCAI Awards 2026 categories, submitting nominations, and managing reviews and awards through an admin dashboard.

## Folders

- `backend/` - Node.js, Express, TypeScript, and MongoDB (Mongoose) REST API
- `client/` - React, TypeScript, Vite, Tailwind CSS, TanStack Query, and React Hook Form frontend

## Main Features

- **Public pages:** Landing page, active award categories browser with backend search, track/age filters, and pagination.
- **Customer portal:** Sign up / sign in with HttpOnly cookie sessions, nominate yourself or someone else (up to 2 categories per user, duplicate checks, required parent/guardian details for ages 8-17), and track nomination status (`Pending`, `Accepted`, `Rejected`) with unique `OCAI-2026-XXXX` IDs.
- **Admin panel:** Overview stats, nomination review modal (accept/reject with required rejection remarks), award category create/edit/toggle active state, and registered users list with nomination history.

## What You Need Installed

- Node.js (v20 or newer recommended)
- pnpm (`npm install -g pnpm`)
- MongoDB (local MongoDB instance or a MongoDB Atlas connection string)

## How to Run Locally

### 1. Install dependencies

Open a terminal in the project root and install packages for both `backend` and `client`:

```bash
pnpm --dir backend install
pnpm --dir client install
```

### 2. Set up backend environment variables

Copy the example environment file:

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and update the values for your machine:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ocai_awards_2026
JWT_SECRET=replace-with-a-strong-random-secret-at-least-32-chars
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
BCRYPT_SALT_ROUNDS=12
```

If you are using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 3. Add sample data (optional, recommended)

To populate sample awards, demo users, and sample nominations:

```bash
pnpm --dir backend seed
```

To reset and re-insert the sample data from scratch:

```bash
pnpm --dir backend seed -- --reset
```

#### Demo Login Accounts (from seed)

- **Customer:** `customer@ocaiawards.example` / `Customer@2026`
- **Admin:** `admin@ocaiawards.example` / `Admin@2026`

### 4. Start the backend server

```bash
pnpm --dir backend dev
```

The API runs on `http://localhost:5000`.
Swagger API docs are available at `http://localhost:5000/api/docs`.

### 5. Start the frontend app

Open a second terminal and run:

```bash
pnpm --dir client dev
```

The app opens on `http://localhost:5173`. In development, Vite automatically forwards `/api` requests to `http://localhost:5000`.

## Useful Commands

### Backend (`backend/`)

```bash
pnpm --dir backend dev        # Start dev server with watch mode
pnpm --dir backend build      # Compile TypeScript to dist/
pnpm --dir backend start      # Run compiled server (node dist/server.js)
pnpm --dir backend test       # Run Vitest unit & integration tests
pnpm --dir backend typecheck  # Check TypeScript types
pnpm --dir backend lint       # Run ESLint
```

### Client (`client/`)

```bash
pnpm --dir client dev         # Start Vite dev server
pnpm --dir client build       # Typecheck and build production bundle to dist/
pnpm --dir client lint        # Run ESLint
pnpm --dir client preview     # Preview production build
```

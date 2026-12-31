# CLMS - Contract & License Management System (Full Edition)

A role-based web app to manage contracts, renewals, vendors and software licenses from one dashboard.

**Live demo:** https://clms-frontend.vercel.app/login

## What's included
- Secure login (JWT in an HTTP-only cookie) with role-based permissions
- Four roles: Admin, License Manager, Contract Manager, Viewer
- Executive dashboard (KPIs, charts, upcoming renewals)
- Contract management: create, edit, filter, renew, documents
- License management: add, edit, search, assign and revoke allocations
- Vendor management
- Reminder Center for upcoming contract and license expiries
- Reports with export
- User management and a Roles & Permissions matrix (create custom roles)
- Audit logs of who changed what
- Demo data (seed) so you can explore right away
- Step-by-step deployment guide (`DEPLOYMENT.md`)


## Tech stack
React (Vite), Redux Toolkit, Bootstrap, Recharts, Node.js, Express, Prisma ORM, MySQL/MariaDB, JWT, Zod

## Folder structure
```
Backend/    Express API (routes, controllers, services, middleware, prisma/)
Frontend/   React app (Vite)
DEPLOYMENT.md   How to put it online
```

## Requirements
- Node.js 18 or newer
- MySQL 8 or MariaDB 10.6+ (XAMPP works fine locally)

## Local setup

### 1. Database
Start MySQL (XAMPP -> MySQL -> Start) and create an empty database called `clms_db`
(phpMyAdmin -> New -> `clms_db` -> Create).

### 2. Backend
```bash
cd Backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
```
Open `.env` and set `DATABASE_URL` and a random `JWT_SECRET`. Then:
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```
Health check: http://localhost:3000/api/health should return `{"status":"ok"}`.

### 3. Frontend
In a second terminal:
```bash
cd Frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev
```
Open http://localhost:5173

## Demo accounts
Password for all demo users: `CLMS@804!`

| Role | Email |
|---|---|
| Admin | admin@clms.test |
| License Manager | licensemanager@clms.test |
| Contract Manager | contractmanager@clms.test |
| Viewer | viewer@clms.test |

Change these passwords (or delete the demo users) before using the app with real data.

## Going live
See `DEPLOYMENT.md`.

## Troubleshooting
- **Cannot connect to database:** check `DATABASE_URL`; keep `DB_SSL=false` for local MySQL.
- **CORS error:** locally the frontend must run on a port between 5173 and 5184. In production set `FRONTEND_URL` on the backend.
- **Network error on login:** make sure the backend is running and `VITE_API_URL` matches its address.
- **Login works but you are logged out on refresh (production):** see the cookie notes in `DEPLOYMENT.md`.

## License
See `LICENSE.txt`. Commercial use allowed for the purchaser; no resale or public redistribution of the source code.

## Author
Hadia Sabbar
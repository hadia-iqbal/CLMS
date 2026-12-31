# Deployment Guide

Overall plan: **Database** (cloud MySQL) + **Backend** (Node host) + **Frontend** (static host).
Free plans and menus change over time, so check each provider's current pricing and docs.

## 0. Before you start
- Push your code to a **private** GitHub repository (never commit `.env`).
- Add a `"start": "node server.js"` script in `Backend/package.json` if it is not there.

## 1. Database
Create a MySQL or MariaDB database with any provider (for example Aiven, TiDB Cloud, Railway, or your own VPS).
Copy the connection string; it looks like `mysql://USER:PASSWORD@HOST:PORT/DBNAME`.
Most cloud databases require SSL, so you will set `DB_SSL=true`.

## 2. Backend (for example Render or Railway)
1. Create a new Web Service from your repository, root directory `Backend`.
2. Build command: `npm install && npx prisma generate`
3. Start command: `npm start`
4. Environment variables:
   ```
   DATABASE_URL=<your cloud connection string>
   JWT_SECRET=<long random string>
   DB_SSL=true
   NODE_ENV=production
   FRONTEND_URL=<your frontend URL, filled in after step 3>
   ```
5. Create the tables and demo data **once** (from your own computer, with `.env` pointing to the cloud database):
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
6. Open `https://YOUR-BACKEND-URL/api/health`. You should see `{"status":"ok"}`.

## 3. Frontend (Vercel or Netlify)
1. New project from your repository, root directory `Frontend`, framework: Vite.
2. Environment variable: `VITE_API_URL=https://YOUR-BACKEND-URL/api`
3. Deploy. `Frontend/vercel.json` already handles page refreshes on Vercel (for Netlify add a `_redirects` file with `/*  /index.html  200`).
4. Copy the frontend URL and set it as `FRONTEND_URL` in the backend, then redeploy the backend.

## 4. Two code changes needed when frontend and backend are on different domains

**a) CORS** - in `Backend/server.js`, right after the `for` loop that fills `allowedOrigins`, add:
```js
if (process.env.FRONTEND_URL) allowedOrigins.push(process.env.FRONTEND_URL);
```

**b) Login cookie** - in `Backend/src/controllers/auth.controller.js`, where the `token` cookie is set,
use these options (and use the same `secure` / `sameSite` when clearing the cookie on logout):
```js
const isProd = process.env.NODE_ENV === "production";
res.cookie("token", token, {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  maxAge: 8 * 60 * 60 * 1000,
});
```
Also add `app.set("trust proxy", 1);` near the top of `server.js` when the backend runs behind a proxy (Render, Railway).

> Some browsers (Safari, Brave) block cookies between different domains. The most reliable setup is to
> serve both from the same parent domain, for example `app.yourdomain.com` and `api.yourdomain.com`.

## 5. After deploying
- Log in with a demo account, then change the demo passwords or delete the demo users.
- Use a strong, unique `JWT_SECRET` in production.
- Keep regular database backups.
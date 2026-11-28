# Dojana Studio — website

Lead / enquiry website for Dojana Studio (sofas and furniture made to measure in Bengaluru).
No cart, no checkout, no online payment: visitors browse or build a sofa and send an enquiry
(WhatsApp or call back). The owner follows up offline.

```
client/   React 19 + Vite 8, Tailwind CSS v4, React Router, Embla, three + @react-three/fiber + drei
server/   Node 20+, Express 5, Mongoose, zod, JWT (httpOnly cookie), Cloudinary + Resend via fetch
docs/     PROJECT_STATE.md (status + QA), TODO_CLIENT.md (facts the owner still has to give)
```

## Run locally

Requirements: Node 20.12+ (22 recommended), a MongoDB connection string (Atlas free tier works).

```bash
# 1. install
cd server && npm install
cd ../client && npm install

# 2. environment files (never commit them)
#    copy server/.env.example -> server/.env  and fill MONGODB_URI, JWT_SECRET, SEED_ADMIN_*
#    copy client/.env.example -> client/.env  (defaults are fine for local dev)

# 3. seed sample data + first admin (safe to run again; it never overwrites your edits)
cd server && npm run seed

# 4. start (two terminals)
cd server && npm run dev        # API on http://localhost:4000
cd client && npm run dev        # site on http://localhost:5173 (proxies /api to :4000)

# admin: http://localhost:5173/admin  (log in with SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)
```

Other commands:

```bash
cd client && npm run build      # production build -> client/dist
cd client && npm test           # price-estimate mirror + width formula tests
cd server && npm test           # lead validation (zod) + price estimate tests
```

QA helpers: add `?3d=none`, `?3d=low` or `?3d=high` to any URL to force a 3D quality tier.

## Deploy checklist (all free tiers)

### 1. MongoDB Atlas
- Create a free M0 cluster, a database user (password without special URL characters is easiest).
- **Network Access → Add IP → `0.0.0.0/0`** (Render free tier has no fixed outbound IP).
- Connect → Drivers → copy the URI, add the database name: `…mongodb.net/dojana?retryWrites=true&w=majority`.

### 2. Cloudinary (photos)
- Sign up → Dashboard → API Keys: copy Cloud name, API key, API secret.

### 3. Resend (new-lead emails, optional)
- Sign up → API Keys → create key. To email any address, verify your domain in Resend and set
  `MAIL_FROM` like `Dojana Studio <leads@yourdomain.in>`. Without a verified domain Resend only
  delivers to your own Resend account email.

### 4. Render (backend)
- New → Blueprint → pick this repo (uses `render.yaml`), or New → Web Service with
  root directory `server`, build `npm install --omit=dev`, start `npm start`, health check `/api/health`.
- Environment variables: `NODE_ENV=production`, `TRUST_PROXY=2`, `MONGODB_URI`, `JWT_SECRET`
  (long random), `CLIENT_ORIGIN` (your Netlify URL and custom domain, comma-separated, no trailing slash),
  `CLOUDINARY_*`, `RESEND_API_KEY`, `MAIL_FROM`.
- Seed once: Render Shell → `npm run seed` with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` set
  (or run the seed locally against the Atlas URI). Remove the seed password variables afterwards.
- Copy the service URL, e.g. `https://dojana-api.onrender.com`.

### 5. Netlify (frontend)
- Edit `client/public/_redirects`: replace both `RENDER_URL` with the Render URL (keep `/api/:splat`).
- New site from Git → `netlify.toml` sets base `client`, build `npm ci && npm run build`, publish `dist`.
- Environment: `VITE_API_URL=/api` (already in netlify.toml) and `VITE_SITE_URL=https://your-domain`.
- After the first deploy add the Netlify URL / domain to `CLIENT_ORIGIN` on Render.

### 6. After launch
- Admin → Settings: fill everything in the "Missing client info" list (see docs/TODO_CLIENT.md),
  replace sample prices, replace or delete the products marked **sample**, upload photos.
- Free Render sleeps after ~15 min idle; the site shows "Please wait, waking up our server…" and
  pre-warms the API on every page load. An external uptime pinger on `/api/health` keeps it awake.

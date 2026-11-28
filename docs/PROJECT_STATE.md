# Project state — Dojana Studio

Last updated: 2026-11-27. All phases P1–P9 done. No git commands were run.

## Phases

| Phase | Status | Notes |
|-------|--------|-------|
| P1 Setup | Done | Monorepo, Vite 8 + React 19 + Tailwind v4 `@theme` tokens, self-hosted fonts (Fontsource, display weight preloaded), clay/flat/glass utilities, all keyframes, reduced-motion, layout shell, router, fetch wrapper with cold-start loader |
| P2 Backend core | Done | Models, settings defaults, idempotent seed, public API, lead API (zod, honeypot, rate limit), Resend email, sitemap |
| P3 SVG + UI + motion | Done | `SofaSvg` renderer, buttons with squish, chips, swatches, modal, accordion, letter drop, jelly, inflate, wobble, wave, pendulum, strip, ring |
| P4 Home | Done | All 9 sections, API-driven, hidden-when-empty |
| P5 Catalogue + leads | Done | Collections (filters, load more), category, product (Embla + 3D toggle), enquiry modal everywhere, exit intent, attribution, pixels + consent |
| P6 3D | Done | Lazy `SofaCanvas`, procedural `SofaModel`, runtime fabric textures, tiers, one-canvas slot, context-loss fallback |
| P7 Configurator + pages | Done | `/build` with URL state and live estimate; visit/contact/privacy/terms/404; FAQ |
| P8 Admin | Done | Auth, dashboard, leads (filters, drawer, notes, CSV), products (uploads, reorder, alt, 3D preview), categories, fabrics, settings + missing-info checklist |
| P9 SEO/QA/deploy | Done | Metadata, JSON-LD, robots/sitemap, a11y + perf passes, deploy files, README, TODO_CLIENT |

## Key files

- 3D: `client/src/three/` — `SofaStage.jsx` (lazy loading, load gate, one-canvas slot, fallback), `SofaCanvas.jsx`, `SofaModel.jsx`, `materials.js`, `useQuality.js`, `config.js` (width formula), `fallback/SofaSvg.jsx`
- Leads: `client/src/components/enquiry/EnquiryForm.jsx`, `client/src/lib/leads.js`, `client/src/lib/attribution.js`, `client/src/lib/tracking.js`, `server/src/routes/leads.js`, `server/src/lib/schemas.js`, `server/src/lib/mail.js`
- Cold start: `client/src/lib/api.js`, `client/src/components/layout/ColdStartLoader.jsx`
- Pricing: `server/src/lib/pricing.js` mirrored by `client/src/lib/pricing.js` (tests compare both)
- Admin: `client/src/admin/*`, `server/src/routes/admin.js`, `server/src/routes/adminLeads.js`

## 3D quality tiers

- `high`: dpr [1, 1.75], antialias, ±12° sway, contact shadows 1024, bump maps, 256 px textures.
- `low`: dpr 1, no antialias, no sway, shadows 512, no bump maps, 128 px textures. Chosen for ≤4 GB RAM, ≤4 cores, reduced motion, save-data, or small screens with dpr ≥ 3.
- `none` (SVG only): no WebGL; very low device with reduced motion or save-data; save-data on a phone; WebGL context lost twice (first loss → SVG, retry once).
- When 3D loads: desktop after `load` + 1.2 s + idle; phones/tablets only after the first touch/scroll/key. The SVG shows instantly before that, in the same box (no layout shift).
- Max one live Canvas per page (slot registry); a Canvas unmounts when scrolled away (200 px margin) or the tab is hidden; `frameloop="demand"`.

## Measurements (local `vite preview`, Lighthouse 12 headless, simulated throttling)

Bundle (gzip): initial JS 109.6 KB (`index`), CSS 10.7 KB; 3D lazy chunk `SofaCanvas` 272.9 KB (1.0 MB raw: three + r3f + drei parts). `dist/index.html` has **no** preload of the 3D chunk.

| Page | Perf | A11y | Best pr. | SEO | FCP | LCP | TBT | CLS | 3D loaded |
|------|------|------|----------|-----|-----|-----|-----|-----|-----------|
| `/` mobile | 97 | 100 | 100 | 100 | 1.7 s | 1.7 s | 150 ms | 0 | no (waits for touch) |
| `/build` mobile | 80 | 100 | 100 | 100 | 2.1 s | 2.9 s | 510 ms | 0 | no |
| `/products/…` mobile | 81 | 100 | 100 | 100 | 2.0 s | 3.0 s | 470 ms | 0 | no |
| `/` desktop | 83 | 100 | 100 | 100 | 0.4 s | 0.4 s | 390 ms | 0 | **yes** |

Before the load gate, mobile home with the 3D chunk loading during the audit scored 69 (TBT 2.28 s; headless Chrome renders WebGL in software, which makes this worse than a real phone).

## QA results

Passed:
- `npm run build` passes; tests: server 21/21 (zod lead schema, phone rules, sanitising, settings/product schema defaults, price estimate), client 4/4 (client estimate equals server for all 288 combinations, INR format, width formula).
- Server with no `MONGODB_URI`: clear one-line error, exit 1, no stack or secrets.
- API smoke test against an in-memory MongoDB: seed ran twice (idempotent), public settings do not include `notificationEmail`, public products do not include `isSample`, lead detail never returns the IP hash, honeypot returns 201 without saving, the 6th lead in an hour from one IP → 429, admin without cookie → 401, mutating admin requests without an allowed Origin → 403, wrong login gives the same generic message, body > 100 kb → 413, category delete blocked while products exist, duplicate slugs get `-2`, CSV export works.
- Browser: hero 3D renders; teaser takes the single canvas when the hero leaves view; `?3d=none` → 0 canvases + SVG; modal focus trap, Esc closes, focus returns to the opener; validation messages; error state keeps typed data + Retry + WhatsApp fallback; success state; WhatsApp/Call/contact column hidden when settings are empty; admin login, settings checklist, product save.
- Widths 360/390/768/1024/1440 on 8 routes: no horizontal overflow (after fix), exactly one `h1` per page.
- Content audit (grep): no hardcoded phone/address/price, no "free delivery", no lorem ipsum or "[Address]", no pink/green/purple, all UI text English. WhatsApp links are only built from Settings (`lib/whatsapp.js`); the admin lead drawer links to the customer's own number.

Fixed during QA:
- Manual Rolldown chunk groups pulled React into the 3D chunk and made every page load three.js, then broke module init order (blank page). Removed; the 3D code now splits naturally at the lazy boundary.
- "COLLECTIONS" heading overflowed at 360/390 px → fluid heading sizes (`.h-page`, `.h-section`).
- CLS 0.21 on lazy routes (footer jumping) → full-height Suspense fallback.
- Butter eyebrow text on cobalt failed contrast → navy pill / white text.
- Mobile TBT from the 3D chunk → interaction-gated loading on touch devices.
- CSV phone numbers got a formula-guard quote → plain `+91…` numbers exempt.
- Admin requests now have their own rate-limit budget; admin login shows the real 429 message.
- 3D colour fidelity: ACES tone mapping made butter look olive → Neutral tone mapping; brighter rug.

Not verified (needs real services/devices):
- Real Cloudinary upload and delete, real Resend email (no keys used in QA).
- Real phones (GPU performance, WebGL context loss), Safari backdrop-filter, screen readers end-to-end.
- Reduced-motion was checked in CSS (global `animation: none` rule), not on a device.
- Netlify → Render proxy in production.

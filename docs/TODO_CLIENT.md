# TODO(client) — facts the owner still has to give

Nothing below is invented on the website. Every empty item is **hidden** until it is filled in.
Most items are filled in **Admin → Settings** (`/admin/settings`); the page shows a live
"Missing client info" checklist at the top.

| # | Item | Where to fill it | What is hidden until then |
|---|------|------------------|---------------------------|
| 1 | Phone number | Settings → Contact → Phone | Call buttons (mobile bar, contact blocks, footer) |
| 2 | WhatsApp number (digits with country code, e.g. 9198xxxxxxxx) | Settings → Contact → WhatsApp number | All WhatsApp buttons, floating WhatsApp, "Send on WhatsApp" |
| 3 | Public email | Settings → Contact → Public email | Email links, privacy/terms contact line |
| 4 | Instagram / Facebook links | Settings → Contact | Social links |
| 5 | Showroom 1 & 2: name, address, opening hours, phone, Google Maps link | Settings → Showrooms | Showroom cards, addresses in footer, map buttons, address in Google structured data |
| 6 | Factory location / extra map links | Settings → Showrooms → Extra map links | Directions buttons |
| 7 | Warranty terms | Settings → Delivery & lead time → Warranty | Warranty FAQ question |
| 8 | Is delivery included in the price or charged? | Settings → Delivery line (current neutral text: "Delivery across Bengaluru. Charge quoted for your area.") | — (neutral wording used) |
| 9 | Real prices (seat prices, L/U-shape extra, arms, legs, fabric price factors) | Settings → Pricing table; Fabrics → price factor; Products → price | Live estimate shows "Get a quote" if seat prices are empty. **Seeded values are SAMPLE prices — replace them.** |
| 10 | Final category list | Admin → Categories | Seeded placeholders: Sofas, L-shapes, Recliners, Beds & Headboards, Chairs, Custom (marked *sample*) |
| 11 | Real products + photos | Admin → Products | 9 sample products are marked **sample** — replace or delete them |
| 12 | Fabric list and colours | Admin → Fabrics | 8 seeded fabrics (blues, neutrals, butter, browns) |
| 13 | Registered business name and GSTIN | Settings → Contact | Footer legal line, structured data |
| 14 | Email address for new-lead notifications | Settings → Notifications (+ `RESEND_API_KEY` on server) | Lead emails |
| 15 | Final website URL | Settings → Tracking & site → Website URL, and `VITE_SITE_URL` on Netlify | Absolute sitemap URL in robots.txt, canonical base |
| 16 | Meta Pixel ID / GA4 ID (optional) | Settings → Tracking & site | Tracking + cookie banner (both off until set) |
| 17 | Logo / share image (optional) | Send a file; then add as `client/public/og-image.jpg` and set it in `Seo.jsx` | og:image for home/static pages (product pages already use their photos) |

Code markers: search the code for `TODO(client)`.

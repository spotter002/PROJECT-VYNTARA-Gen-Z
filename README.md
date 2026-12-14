# VYNTARA

**Print. Press. Flex.** A production-ready storefront + custom-quote system + admin studio for a Nairobi branding shop with an 8-in-1 heat press and a vinyl plotter.

- **Storefront:** Next.js 14 App Router, TypeScript, Tailwind, Framer Motion, GSAP ScrollTrigger, Lenis
- **Data:** PostgreSQL + Prisma (32 seeded products, 24 portfolio samples, 8 orders, 5 quotes)
- **Auth:** Auth.js (credentials) for admin/staff, bcrypt cost 12, optional TOTP 2FA
- **Payments:** M-Pesa Daraja STK Push (primary) and Paystack cards behind one provider abstraction
- **Media:** 38 generated, name-matched product/site photos served locally from `public/images`; Cloudinary signed direct uploads for new artwork
- **Email:** Resend order/quote/status notifications

---

## 1. Quick start (local)

Requirements: Node 18.17+ (tested on Node 24), npm, and a PostgreSQL 14+ database.

```bash
npm install
cp .env.example .env          # fill in values; the defaults work for local dev
```

### Option A — no Postgres installed? Use the embedded dev database

The repo ships a dev-only embedded PostgreSQL (`scripts/dev-db.ts`) that runs as your user on port 5432.

```bash
npm run db:dev                # terminal 1 — keep running
```

Then create the schema and seed:

```bash
npm run db:push
npm run db:seed
```

`npm run setup:local` runs generate + push + seed in one go (with the DB already running).

### Option B — your own Postgres / Neon / Supabase

Point `DATABASE_URL` and `DIRECT_URL` at your database, then:

```bash
npx prisma migrate deploy     # apply prisma/migrations/0001_init
npm run db:seed
```

The migration SQL is committed in `prisma/migrations/0001_init/migration.sql`. For a fresh local database you can also use `npm run db:push`.

### Run it

```bash
npm run dev                   # http://localhost:3000
```

### Admin login

The seed creates one admin from env:

- **URL:** `/admin`
- **Email:** `admin@vyntara.co.ke` (or `SEED_ADMIN_EMAIL`)
- **Password:** `ChangeMe!2026` (or `SEED_ADMIN_PASSWORD`)

Change this password before deploying. Five failed logins lock the account for 15 minutes.

---

## 2. Environment variables

All variables are validated at runtime by `lib/env.ts` (`@t3-oss/env-nextjs`). Optional integrations degrade to a clearly-labelled development mode instead of crashing the shop.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Pooled Postgres URL (`?sslmode=require` in production) |
| `DIRECT_URL` | prod | Direct (non-pooled) URL for migrations |
| `AUTH_SECRET` | yes | 32+ random chars: `openssl rand -base64 48` |
| `ADMIN_SESSION_HOURS` | no | Admin session lifetime, default 8 |
| `NEXT_PUBLIC_APP_URL` | yes | Canonical origin used in metadata, emails, callbacks |
| `SEED_ADMIN_*` | no | Seeded admin name/email/password |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | no | Image uploads + seed re-hosting |
| `CLOUDINARY_UPLOAD_FOLDER` | no | Base folder, default `vyntara` |
| `RESEND_API_KEY` / `EMAIL_FROM` / `OWNER_EMAIL` | no | Transactional email + owner alerts |
| `MPESA_ENV` | no | `sandbox` or `production` |
| `MPESA_CONSUMER_KEY` / `CONSUMER_SECRET` / `PASSKEY` / `SHORTCODE` | for M-Pesa | Daraja credentials |
| `MPESA_CALLBACK_URL` | for M-Pesa | Public HTTPS URL to `/api/payments/mpesa/callback` |
| `MPESA_ALLOWED_IPS` | no | Comma-separated callback source IP allowlist |
| `PAYSTACK_SECRET_KEY` / `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | for cards | Paystack keys |
| `PAYSTACK_CALLBACK_URL` | no | Card return URL |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | no | Distributed rate limiting (memory fallback otherwise) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | prod | Invisible captcha on public forms |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | no | Floating WhatsApp + footer |
| `FREE_DELIVERY_THRESHOLD` / `DELIVERY_FEE` | no | Default delivery rules (also editable in admin settings) |

### Development payment simulation

Without Daraja/Paystack credentials, checkout still works end-to-end **in development only**:

- M-Pesa returns a `SIM-CO-…` checkout id and the status poll auto-confirms on the first poll. Checkout also shows a **Simulate payment** button.
- Cards redirect to `/api/payments/paystack/simulate`, which marks the payment successful and lands on the success page.

In `NODE_ENV=production` missing credentials throw a clear configuration error — the app never pretends money was taken.

---

## 3. Third-party configuration

### Cloudinary

1. Dashboard → Product Environment Credentials → copy cloud name, API key, API secret into `.env`.
2. Uploads: admin product/portfolio/testimonial images and quote attachments use **signed direct uploads** — the browser receives a short-lived signature from `/api/admin/uploads/sign` or `/api/uploads/sign`; files never pass through the app server.
3. Admin image upload allows JPG/PNG/WebP up to 8 MB; the signature restricts formats and folder.
4. Product and site photos are committed in `public/images` and seeded by name (e.g. `basic-printed-tee-1.webp`). Replace a file in place or use the admin uploader; Cloudinary is used for new uploads when configured.

If Cloudinary is **not** configured, the admin image fields still accept pasted HTTPS URLs, and quote uploads show a clear "not configured" notice.

### M-Pesa Daraja

1. Create a Daraja app, get Consumer Key/Secret and the shortcode passkey.
2. Set `MPESA_ENV`, keys, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, and a public `MPESA_CALLBACK_URL` (`https://yourdomain/api/payments/mpesa/callback`).
3. Optionally lock callbacks to Safaricom IPs with `MPESA_ALLOWED_IPS`.
4. Flow: checkout → `POST /api/checkout` → STK push → status polling → callback.
   The callback validates the payload, checks the checkout id, verifies the amount, and updates payment + order in a transaction with a conditional `PENDING` check, so duplicate callbacks are idempotent.

### Paystack

1. Add secret/public keys, set `PAYSTACK_CALLBACK_URL=https://yourdomain/checkout/success`.
2. Webhook URL: `https://yourdomain/api/payments/paystack/webhook` (event `charge.success`).
3. Webhook signatures are verified with HMAC SHA-512 (`x-paystack-signature`).

### Resend

Set `RESEND_API_KEY`, a verified `EMAIL_FROM`, and `OWNER_EMAIL`. Without a key, emails are logged to the server console in development only.

### Turnstile

Set the site/secret keys. Without them, forms work in development; **in production a missing secret rejects public form submissions** (fail closed). The widget is invisible and tokens are verified server-side.

---

## 4. Deployment (Vercel + Neon/Supabase)

1. Create a Postgres database (Neon/Supabase). Copy pooled + direct URLs.
2. Import the repo into Vercel; add every variable from `.env.example` (Production and Preview).
3. Set `NEXT_PUBLIC_APP_URL` to the deployed origin, and `MPESA_CALLBACK_URL` / `PAYSTACK_CALLBACK_URL` to the deployed HTTPS URLs.
4. Run migrations once from CI or locally against production:
   `DATABASE_URL=... DIRECT_URL=... npx prisma migrate deploy`
5. Seed once (optional for production, useful for demo data):
   `DATABASE_URL=... npx tsx prisma/seed.ts` — **note:** the seed clears shop tables first, so never run it against a live shop.
6. Deploy. Verify `/api/auth/csrf` responds, then sign in at `/admin` and change the seed password.

Node runtime is required for Prisma/Auth.js routes; do not deploy the admin to an Edge-only runtime.

### Database operations & backups

- Use least-privilege DB roles in production; enable SSL (`sslmode=require`).
- Neon/Supabase daily backups: enable PITR where available and keep at least 7 days.
- Restore drill: `pg_dump` nightly to encrypted object storage (e.g. R2) with a 30-day retention.
- Admin actions are recorded in `AuditLog` (actor, action, entity, IP, metadata).

---

## 5. How the owner adds a product (5 steps)

1. **Admin → Products → + New product.**
2. Fill name, price (KES), category and description; the slug fills itself. Add a compare-at price if it's on promo.
3. Upload images (drag to reorder, star for cover) or paste URLs. Add alt text for accessibility.
4. Add variants: size, colour, SKU, optional price override, stock. Toggle **Customisable** / **Featured**, then set the product **Active**.
5. **Create product.** Check the live card preview, then open **View in shop**. Use the order status dropdown to email a customer when an order moves stages.

CSV bulk import/export is on the same Products screen (`name,slug,description,basePrice,category,images,variants`).

---

## 6. Security checklist implemented

- bcrypt (cost 12) password hashes; admin-only credentials login; 5-attempt lockout; JWT sessions with 8h default timeout; optional TOTP.
- Middleware gate on `/admin` + `/api/admin`, plus per-handler `requireRole()` checks on every admin API (ADMIN vs STAFF separation).
- Zod validation on every mutation; Prisma parameterized queries only (including the optional full-text search via `Prisma.sql`).
- Same-origin enforcement on mutating browser APIs; signed Paystack webhooks; M-Pesa payload/amount/idempotency validation.
- CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy via `next.config.mjs`; API responses `no-store`/`noindex`.
- Rate limits: login (middleware), checkout, quotes, contact, M-Pesa status, uploads, analytics (Upstash when configured, in-memory otherwise).
- Upload safety: images/PDF only, 8 MB cap, Cloudinary signature restricts formats; magic-byte detection + SVG sanitizer helpers in `lib/uploads.ts`.
- Honeypot + Turnstile on checkout, quote and contact forms; consent checkbox with link to the privacy policy.
- No secrets or payment details in client bundles, logs or URLs; audit log for admin changes.
- Privacy page covers Kenya DPA 2019 / GDPR basics and a delete-my-data path via contact.

Known limitation: the in-memory rate-limit fallback is per server instance; configure Upstash for multi-instance production.

---

## 7. Performance, SEO & accessibility

- `next/image` with blur placeholders, responsive `sizes`, AVIF/WebP, lazy loading below the fold.
- Route-level code splitting; GSAP/ScrollTrigger loaded lazily inside the pinned section; Recharts only in admin.
- ISR (`revalidate`) on shop/product/work; force-dynamic for cart/checkout/admin data.
- Dynamic metadata, OG tags, Product + LocalBusiness JSON-LD, `sitemap.xml`, `robots.txt`, PWA manifest.
- Keyboard-operable menus, filters, gallery and sliders; visible lime focus rings; ARIA labels/pressed states; skip link; alt text on all seeded imagery.
- `prefers-reduced-motion` disables Lenis, marquee, cursor, parallax and confetti.

### Verifying performance (practical)

1. **Repeatable production check**
   ```bash
   npm run perf:check
   ```
   This builds, starts a production server on port 3001, times `/`, `/shop`, and a product page (TTFB/total), and reports static bundle size plus the largest JS chunks. Compare these numbers before/after a change; do not rely on dev-mode impressions.

2. **Manual browser check**
   - Run `npm run build && npm start`, open Chrome DevTools → Performance, record while scrolling `/shop` and the homepage.
   - Look for long tasks (>50ms), layout thrash, and frame drops during scroll/hover.
   - Run Lighthouse (Performance) on the production origin and record LCP, CLS, TBT, and the overall score.
   - In DevTools → Network, confirm only above-the-fold images load eagerly and below-the-fold images lazy-load.

3. **Bundle check**
   - `npm run build` output plus `.next/static` size (`du -sh .next/static`).
   - Watch the largest chunks from `npm run perf:check`; investigate any new chunk above ~300KB.

4. **Regression guard**
   - Keep `npm run typecheck`, `npm test`, and `npm run build` green.
   - Re-run `npm run perf:check` after performance-related edits and note the TTFB/total deltas.

---

## 8. Tests

```bash
npm test          # 16 tests: checkout totals, M-Pesa callback parsing/idempotency, auth guards
npm run typecheck
npm run build
```

Tests are pure/unit tests (Vitest) and do not require a database.

---

## 9. Project structure

```
app/
  (store)/            storefront: home, shop, product, checkout, custom, work, about, contact, privacy
  admin/              login + protected route group (dashboard, products, orders, quotes, …)
  api/                public + admin route handlers, Auth.js, payments, uploads, analytics
components/           home sections, shop, cart, checkout, custom wizard, admin, ui
lib/                  env, db, auth guards, pricing, orders, payments, mpesa, email, security, csv, media
prisma/               schema, seed, committed initial migration
scripts/              embedded dev Postgres + local setup
tests/                Vitest suites
```

---

## 10. Content & image rules

- No copyrighted logos or characters. Anime products are labelled “anime-inspired” and use original artwork.
- Seeded photos are generated, name-matched studio mockups committed under `public/images` (product photos 900×1125 WebP, plus work/site/avatar assets), so the catalog never depends on a third-party image host.
- Prices, stock, delivery rules and socials are editable from **Admin → Settings**.

---

## 11. Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next dev server |
| `npm run build` / `start` | Production build / serve |
| `npm run db:dev` | Local embedded PostgreSQL (dev only) |
| `npm run db:push` | Push schema without a migration (dev) |
| `npm run db:migrate` | Apply committed migrations |
| `npm run db:seed` | Clear + reseed shop data |
| `npm run setup:local` | generate + push + seed |
| `npm test` / `typecheck` / `lint` | Checks |
| `npm run db:studio` | Prisma Studio |

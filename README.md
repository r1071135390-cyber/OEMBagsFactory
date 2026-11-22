# OEM Bags Factory

B2B bag and packaging manufacturing site — `https://oembagsfactory.com`.

Custom manufacturing for canvas bags, non-woven bags, paper bags, food packaging
and fabric bags. MOQ from 100 pieces. Catalogue, use-case landing pages,
RFQ intake, proforma invoices (PI) and online card payment via Stripe.

- **Stack** — Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4
- **Runtime** — Cloudflare Workers via [OpenNext](https://opennext.js.org/cloudflare)
- **Data** — Supabase (Postgres) with a local in-memory fallback
- **Payments** — Stripe Checkout (Payment Element) + webhook

## Project layout

| Path | Purpose |
| --- | --- |
| `src/app/(site)/` | Public pages: home, catalogue, use cases, industries, RFQ |
| `src/app/admin/` | Back office: proformas, RFQs, bank accounts |
| `src/app/pi/` | Public proforma invoice view |
| `src/lib/data/` | Data access — Supabase when configured, seed data otherwise |
| `src/lib/site.ts` | Single source of truth for brand copy and navigation |
| `src/lib/seo.ts` | Canonical URLs, JSON-LD builders |
| `supabase/schema.sql` | Database schema + seed rows |
| `open-next.config.ts` | OpenNext configuration (KV incremental cache) |
| `wrangler.jsonc` | Worker bindings, routes, vars |

## Environment variables

Three separate sources. Do not merge them.

| Source | Contains | Committed? |
| --- | --- | --- |
| `.env.production` | Public build values (canonical origin) | Yes |
| `.env.development.local` | Local dev overrides | No (git-ignored) |
| Cloudflare Worker secrets | Server credentials | N/A |

> **Important:** the OpenNext build compiles **every** `.env*` file into the
> deployed Worker bundle (one snapshot per mode, written to
> `.open-next/cloudflare/next-env.mjs`). Never put a real credential in an
> `.env*` file. Server credentials are Worker secrets and are injected at
> runtime, where they take priority over the compiled snapshot.

### Worker secrets

Set them once with `wrangler secret bulk` (reads exact bytes from a JSON file,
so shell quoting cannot corrupt the values):

```bash
npx wrangler secret bulk secrets.json
```

`secrets.json` (keep this file out of git):

```json
{
  "ADMIN_PASSWORD": "<back-office passphrase>",
  "ADMIN_SESSION_SECRET": "<long random string>",
  "NEXT_PUBLIC_SUPABASE_URL": "https://<project>.supabase.co",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY": "<anon key>",
  "SUPABASE_SERVICE_ROLE_KEY": "<service role key>",
  "STRIPE_SECRET_KEY": "<sk_live_...>",
  "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY": "<pk_live_...>",
  "STRIPE_WEBHOOK_SECRET": "<whsec_...>"
}
```

`wrangler secret bulk` replaces the whole secret set, so keep every key in the
file. A secret change creates a new Worker version and deployment.

Until Supabase and Stripe are configured the site still runs: the catalogue
falls back to the seed products, RFQs are stored in memory with the reference
`RFQ-PREVIEW`, and the payment step is disabled.

## Local development

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run lint
```

`npm run dev` goes through `scripts/run-real.mjs`, which resolves the project
root to its real path. The workspace folder is a Windows junction and
Turbopack / the OpenNext builder cannot handle duplicated absolute paths.

## Deploying to Cloudflare

```bash
npm run cf:build     # next build + OpenNext bundle -> .open-next/
npm run cf:deploy    # upload bundle + assets, publish a new Worker version
```

`cf:deploy` also repopulates the remote KV incremental cache.

The Worker is bound to `oembagsfactory.com` and `www.oembagsfactory.com` via
zone routes (`wrangler.jsonc`). `www` 308-redirects to the apex domain.

### After a deploy

```bash
npx wrangler secret list                # confirm the secrets are present
```

### Cloudflare Git integration

The Cloudflare dashboard's "Set up your application" form belongs to the
**Workers Builds** pipeline (build on push from Git). It is not required for
the local `wrangler deploy` flow above. If you do wire it up, use a build
token scoped to *this* repository — do not reuse a token created for another
project.

## Database

```bash
# supabase/schema.sql contains tables, RLS policies and seed rows
```

Apply it in the Supabase SQL editor for the project's own instance. Each site
owns its data; nothing is shared between projects.

## Conventions

- Brand copy and navigation live in `src/lib/site.ts` — edit there, not in pages.
- Products are seeded in `src/lib/data/seed-products.ts`; each has a unique
  `category`.
- The back office is protected by `ADMIN_PASSWORD`; the session cookie is
  signed with `ADMIN_SESSION_SECRET` and expires after 12 hours.
- Images live in `public/`; `public/Logo.png` is the brand mark and
  `public/Icon.png` is the favicon. Use the supplied assets as-is — do not
  redraw them.

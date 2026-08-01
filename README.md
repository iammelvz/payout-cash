# Payout.cash

Automated royalty and revenue splits for Bitcoin Cash. One integration, unlimited recipients, atomic on-chain.

## What it does

Create a payment invoice with multiple recipients. Buyers pay a single JPP invoice in their BCH wallet; every recipient is paid in the same on-chain transaction. No custody, no reconciliation, no delay.

## Status

Early MVP scaffold. See:
- [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md) — what we're building and why.
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — MVP scope + backlog.
- [`docs/PILOT_CUSTOMERS.md`](docs/PILOT_CUSTOMERS.md) — pilot outreach plan.

## Tech stack

- **Frontend + API:** Next.js 15 (App Router) on Vercel
- **Database + Auth:** Supabase (Postgres)
- **BCH integration:** JSON Payment Protocol (JPP), Chaingraph for chain watching
- **Chain watcher:** Separate long-lived worker (Railway/Fly.io)
- **Billing:** Stripe
- **Email:** Resend

## Local development

```bash
cp .env.example .env.local
# fill in Supabase + other keys

npm install
npm run dev
```

Then open http://localhost:3000.

## Repo layout

```
app/                   Next.js App Router pages and API routes
  api/
    invoices/          POST create invoice
    pay/[id]/          GET (JPP request) + POST (submit signed tx)
lib/                   Shared utilities (Supabase client, BCH helpers, JPP)
supabase/schema.sql    Postgres schema
docs/                  Product spec, roadmap, pilot list
```

## License

TBD (leaning MIT for SDK/widget, source-available for the API server).

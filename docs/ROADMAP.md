# Payout.cash — Roadmap & Backlog

**Last updated:** 2026-08-01

This document tracks what's in the MVP and what has been explicitly deferred. Anything not on this list is not planned.

---

## MVP (Target: 6–8 weeks from repo init)

### Backend / API
- [ ] Supabase project setup (Postgres + Auth)
- [ ] Database schema: `users`, `split_configs`, `split_recipients`, `invoices`, `invoice_outputs`, `webhooks`, `webhook_deliveries`
- [ ] Auth: Supabase Auth (email/password + magic link)
- [ ] API key generation for merchants (per-project keys)
- [ ] `POST /api/split-configs` — create a split rule
- [ ] `GET /api/split-configs/:id` — read a split rule
- [ ] `POST /api/invoices` — create invoice; returns `{id, jpp_url, qr_code_url, expires_at}`
- [ ] `GET /api/pay/:id` — JPP payment request endpoint (wallet-facing)
- [ ] `POST /api/pay/:id` — receive signed tx from wallet, verify outputs, broadcast
- [ ] Invoice expiry job (mark unpaid invoices expired after 15 min)
- [ ] Webhook dispatcher (POST to merchant URL on paid/expired/confirmed)

### Chain watcher (separate service)
- [ ] Fulcrum/Chaingraph websocket subscriber
- [ ] Match confirmed txids to pending invoices
- [ ] Update invoice status → `confirmed`
- [ ] Retry logic on connection drop
- [ ] Deploy target: Railway or Fly.io (Vercel serverless can't hold long-lived connections)

### Dashboard (Next.js App Router)
- [ ] Login / signup (Supabase Auth)
- [ ] Landing page (marketing)
- [ ] Create/edit split config (form with dynamic recipients + %)
- [ ] Invoices list view (filter by status, split config)
- [ ] Invoice detail view (recipients, tx ID, block link)
- [ ] Copy API key + regenerate
- [ ] Webhooks config

### SDK / Widget
- [ ] Node.js SDK: `payout.invoices.create()`, `payout.splitConfigs.create()`
- [ ] Browser JS SDK: create invoice, render QR, poll status
- [ ] Drop-in `<script>` widget: `data-split-id` + `data-amount` → renders "Pay with BCH" button

### Docs
- [ ] Docusaurus or Nextra site
- [ ] Quickstart (5-min integration)
- [ ] API reference
- [ ] Webhook events reference
- [ ] Example: BCH NFT marketplace with 3 recipients

### Infra / ops
- [ ] Vercel project + custom domain (payout.cash)
- [ ] Supabase project (free tier initially)
- [ ] Railway worker for chain watcher
- [ ] Resend for transactional emails
- [ ] Stripe for SaaS billing
- [ ] Sentry for error tracking
- [ ] Basic uptime monitoring (Better Stack or UptimeRobot)

---

## Not in MVP — future backlog

Anything here is deliberately deferred. Do not build until MVP has revenue-generating pilots.

### v1.1 — Polish (weeks 8–12)
- [ ] Fiat/BCH price locking at invoice creation (15-min window, re-quote on expiry)
- [ ] Currency conversion display (show USD/PHP equivalent alongside BCH)
- [ ] Email notifications to buyer/recipients on payment
- [ ] Invoice PDF receipt generation
- [ ] Analytics: per-recipient totals, monthly volume charts
- [ ] CSV export of invoices for accounting
- [ ] Custom invoice memo / branding

### v1.2 — Wallet fallback (weeks 12–16)
- [ ] In-browser transaction builder for non-JPP wallets
- [ ] BIP21 URI fallback (`bitcoincash:qsell?amount=X&paytoextra=...`)
- [ ] QR code with multiple wallet deep-link options

### v2 — On-chain enforcement (Option 1)
- [ ] CashScript covenant contract for royalty enforcement on resales
- [ ] Contract deployer + management UI
- [ ] Integration with BCH NFT marketplaces for CashTokens with baked-in royalties
- [ ] Testnet/chipnet playground

### v2.1 — Recurring payments
- [ ] Subscription split model (monthly BCH payments split among recipients)
- [ ] Reminder / retry logic for missed subscription payments
- [ ] Customer portal for subscribers

### v2.2 — Advanced splits
- [ ] Tiered splits (different % based on total volume)
- [ ] Time-based splits (creator royalty decays after N years)
- [ ] Conditional splits (bonus payout if a threshold is hit)
- [ ] Nested splits (recipient is another split config)

### v3 — Multi-chain
- [ ] EVM support (Ethereum, Base, Polygon) — likely integrate with 0xSplits under the hood
- [ ] Chain selection at invoice creation
- [ ] Multi-chain dashboard / unified reporting

### v3+ — Adjacent products (evaluate demand first)
- [ ] Mobile app for recipients to track earnings
- [ ] Team accounts, roles, SSO
- [ ] On-chain reputation / creator profiles
- [ ] Fiat off-ramp integration (auto-convert BCH to PHP via local exchanges)
- [ ] Escrow / dispute resolution
- [ ] Marketplace of pre-built split templates (music, podcast, affiliate)

---

## Explicitly rejected (do not build)

- **Custodial hot wallet for merchants** — introduces custody risk, kills the "no custody" pitch.
- **Our own BCH wallet** — Paytaca, Bitcoin.com, and Electron Cash already own this.
- **Chain of our own** — we are infrastructure, not a chain.
- **Governance token** — no reason to have one.

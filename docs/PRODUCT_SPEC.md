# Payout.cash — Product Spec (v0.1)

**Owner:** Melvin Gungog (@iammelvz)
**Status:** Draft
**Last updated:** 2026-08-01

---

## 1. Problem

Creators, marketplaces, and merchants accepting Bitcoin Cash have no easy way to automatically split each payment among multiple recipients (seller, creator, platform, collaborators). Today they do it manually via spreadsheets and periodic payouts, which is error-prone, opaque, and requires custody of funds.

## 2. Solution

Payout.cash generates multi-output BCH payment invoices using the JSON Payment Protocol (JPP). When a buyer pays a single invoice through a compatible wallet (e.g., Paytaca), all recipients receive their share in **one atomic on-chain transaction**. No custody, no reconciliation, no delay.

## 3. Target user

**Primary:** BCH-native builders — CashTokens NFT projects, BCH marketplaces, BCH-accepting merchants with affiliate programs, and content platforms with creator revenue shares.

**Secondary (v2+):** Podcasters (Value4Value), BCH game developers, small merchants using Paytaca POS.

## 4. Core features (MVP)

1. **Split rules** — merchant defines recipients and percentages once per project.
2. **Invoice API** — `POST /invoices` returns a JPP payment URL + QR code.
3. **JPP payment endpoint** — wallet-facing endpoint that returns the signed payment request.
4. **Chain watcher** — detects transaction confirmation and updates invoice status.
5. **Webhooks** — notify merchant when an invoice is paid.
6. **Dashboard** — list invoices, split configs, and totals per recipient.

## 5. What it explicitly does NOT do (MVP scope guard)

- No CashScript covenants (peer-to-peer resale enforcement is v2).
- No fiat/BCH price locking or currency conversion.
- No mobile app or wallet — Payout.cash is infrastructure, not a wallet.
- No multi-chain support — BCH only.
- No team accounts, roles, or SSO.
- No invoicing for recurring subscriptions (v2).

## 6. Pricing

- **Free** — up to $500/mo volume, unlimited recipients, community support.
- **Pro** — $19/mo — up to $10K volume, webhooks, priority email support.
- **Business** — $99/mo — up to $100K volume, custom subdomain, raised rate limits.
- **Enterprise** — custom.

Billing in USD via Stripe (users understand this; simplifies accounting).

## 7. Success metrics (next 90 days)

- **5 pilot customers** onboarded with at least 1 real invoice each.
- **1 published case study** from a pilot.
- **$X BCH volume** processed through the platform (target: $10K USD equivalent).
- **1 integration partnership** (Paytaca as primary target).

## 8. Risks

1. **Market size** — BCH's active user base is small; realistic revenue ceiling ~$50K–$200K ARR without multi-chain expansion.
2. **Competitor risk** — Paytaca, Bitcoin.com, or General Protocols could build this natively. Moat must be product quality and speed of iteration.
3. **Wallet compatibility** — JPP support varies across wallets. Paytaca is the anchor; others may need a fallback UI.
4. **BCH ecosystem risk** — if BCH usage flatlines, TAM flatlines with it. Multi-chain is the eventual insurance.

## 9. Out-of-scope decisions to revisit

- Custodial escrow (holding funds briefly for dispute resolution).
- Fiat off-ramp integration (auto-convert BCH received to PHP/USD).
- On-chain reputation / creator profiles.
- Open-source vs. closed-source of the API server (SDK and widget are open source).

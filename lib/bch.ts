// BCH utilities. Minimal helpers used by the invoice + JPP endpoints.
// v0.1 keeps everything numeric and address-validation-only. Chain broadcast
// and confirmation live in the separate chain watcher service.

export const SATS_PER_BCH = 100_000_000;

export function bchToSats(bch: number): number {
  return Math.round(bch * SATS_PER_BCH);
}

export function satsToBch(sats: number): number {
  return sats / SATS_PER_BCH;
}

// Naive cashaddr prefix check. Full validation should use a library
// (mainnet-js or libauth) once we wire in tx verification.
const CASHADDR_RE = /^(bitcoincash|bchtest):(q|p)[a-z0-9]{41,90}$/i;
export function isCashAddress(addr: string): boolean {
  return CASHADDR_RE.test(addr);
}

export type Split = { address: string; bps: number };

// Distribute `totalSats` across splits by basis points (bps: 1/100 of a percent).
// Rounding remainder is added to the first recipient so totals always match.
export function distribute(
  totalSats: number,
  splits: Split[]
): { address: string; sats: number }[] {
  const totalBps = splits.reduce((sum, s) => sum + s.bps, 0);
  if (totalBps !== 10_000) {
    throw new Error(`split bps must total 10000, got ${totalBps}`);
  }
  const out = splits.map((s) => ({
    address: s.address,
    sats: Math.floor((totalSats * s.bps) / 10_000),
  }));
  const remainder = totalSats - out.reduce((sum, o) => sum + o.sats, 0);
  if (out.length > 0) out[0].sats += remainder;
  return out;
}

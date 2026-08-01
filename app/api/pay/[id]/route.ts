import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { buildJppRequest } from "@/lib/jpp";

// GET /api/pay/:id — wallet-facing JPP payment request.
// The wallet fetches this, shows the outputs to the user, and constructs a tx.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const { data: invoice, error } = await supabaseAdmin
    .from("invoices")
    .select("id, status, memo, expires_at, outputs:invoice_outputs(address, amount_sats)")
    .eq("id", id)
    .maybeSingle();
  if (error || !invoice) {
    return NextResponse.json({ error: "invoice not found" }, { status: 404 });
  }
  if (invoice.status !== "pending") {
    return NextResponse.json(
      { error: `invoice is ${invoice.status}` },
      { status: 410 }
    );
  }
  if (new Date(invoice.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "invoice expired" }, { status: 410 });
  }

  const outputs = (invoice.outputs as { address: string; amount_sats: number }[]).map(
    (o) => ({ address: o.address, amount: o.amount_sats })
  );

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const expiresInSec = Math.max(
    30,
    Math.floor((new Date(invoice.expires_at).getTime() - Date.now()) / 1000)
  );

  const jpp = buildJppRequest({
    invoiceId: invoice.id,
    outputs,
    memo: invoice.memo ?? "Payout.cash invoice",
    appUrl,
    expiresInSec,
    network: (process.env.BCH_NETWORK as "main" | "test") ?? "main",
  });

  return NextResponse.json(jpp, {
    headers: { "content-type": "application/payment-request" },
  });
}

// POST /api/pay/:id — wallet submits the signed transaction.
// v0.1: accept, store the raw tx, and mark as "submitted". The chain watcher
// service is responsible for broadcasting + confirming (or we can wire it here
// once we pick a broadcast provider).
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const rawTx: string | undefined = body?.transactions?.[0]?.tx;
  if (!rawTx || typeof rawTx !== "string") {
    return NextResponse.json({ error: "missing signed tx" }, { status: 400 });
  }

  // TODO(v0.2): verify tx outputs match invoice_outputs before accepting.
  // TODO(v0.2): broadcast via Chaingraph / Fulcrum.

  const { error } = await supabaseAdmin
    .from("invoices")
    .update({ status: "submitted", raw_tx: rawTx, submitted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending");
  if (error) {
    return NextResponse.json({ error: "failed to record submission" }, { status: 500 });
  }

  return NextResponse.json({ payment: { transactions: [{ tx: rawTx }] } });
}

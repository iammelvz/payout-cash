import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import QRCode from "qrcode";
import { supabaseAdmin } from "@/lib/supabase";
import { bchToSats, distribute, isCashAddress } from "@/lib/bch";
import { jppUri } from "@/lib/jpp";

const CreateInvoiceSchema = z.object({
  split_config_id: z.string().uuid(),
  amount_bch: z.number().positive(),
  memo: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey) {
    return NextResponse.json({ error: "missing x-api-key header" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = CreateInvoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid request", details: parsed.error.issues },
      { status: 400 }
    );
  }

  // 1. Resolve API key → project
  const { data: project, error: projectErr } = await supabaseAdmin
    .from("projects")
    .select("id, user_id")
    .eq("api_key", apiKey)
    .maybeSingle();
  if (projectErr || !project) {
    return NextResponse.json({ error: "invalid api key" }, { status: 401 });
  }

  // 2. Load split config + recipients
  const { data: splitConfig, error: scErr } = await supabaseAdmin
    .from("split_configs")
    .select("id, project_id, recipients:split_recipients(address, bps)")
    .eq("id", parsed.data.split_config_id)
    .eq("project_id", project.id)
    .maybeSingle();
  if (scErr || !splitConfig) {
    return NextResponse.json({ error: "split config not found" }, { status: 404 });
  }

  const recipients = (splitConfig.recipients as { address: string; bps: number }[]) ?? [];
  if (recipients.length === 0) {
    return NextResponse.json({ error: "split config has no recipients" }, { status: 400 });
  }
  for (const r of recipients) {
    if (!isCashAddress(r.address)) {
      return NextResponse.json(
        { error: `invalid cashaddr: ${r.address}` },
        { status: 400 }
      );
    }
  }

  // 3. Distribute amount across recipients
  const totalSats = bchToSats(parsed.data.amount_bch);
  const outputs = distribute(totalSats, recipients);

  // 4. Persist invoice + outputs
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const { data: invoice, error: invErr } = await supabaseAdmin
    .from("invoices")
    .insert({
      project_id: project.id,
      split_config_id: splitConfig.id,
      total_sats: totalSats,
      memo: parsed.data.memo ?? "Payout.cash invoice",
      status: "pending",
      expires_at: expiresAt,
    })
    .select("id")
    .single();
  if (invErr || !invoice) {
    return NextResponse.json({ error: "failed to create invoice" }, { status: 500 });
  }

  const { error: outErr } = await supabaseAdmin.from("invoice_outputs").insert(
    outputs.map((o) => ({
      invoice_id: invoice.id,
      address: o.address,
      amount_sats: o.sats,
    }))
  );
  if (outErr) {
    return NextResponse.json({ error: "failed to store outputs" }, { status: 500 });
  }

  // 5. Build response
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const uri = jppUri(appUrl, invoice.id);
  const qrDataUrl = await QRCode.toDataURL(uri);

  return NextResponse.json({
    id: invoice.id,
    jpp_url: `${appUrl}/api/pay/${invoice.id}`,
    payment_uri: uri,
    qr_code_data_url: qrDataUrl,
    total_sats: totalSats,
    outputs,
    expires_at: expiresAt,
    status: "pending",
  });
}

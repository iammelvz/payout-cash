// JSON Payment Protocol v2 request builder.
// Spec: https://github.com/bitpay/jsonPaymentProtocol/blob/master/v2/specification.md

export type JppOutput = { amount: number; address: string };

export type JppRequest = {
  network: "main" | "test";
  currency: "BCH";
  outputs: JppOutput[];
  time: string; // ISO 8601
  expires: string; // ISO 8601
  memo: string;
  paymentUrl: string;
  paymentId: string;
};

export function buildJppRequest(params: {
  invoiceId: string;
  outputs: JppOutput[];
  memo: string;
  appUrl: string;
  expiresInSec?: number;
  network?: "main" | "test";
}): JppRequest {
  const now = new Date();
  const expires = new Date(now.getTime() + (params.expiresInSec ?? 900) * 1000);
  return {
    network: params.network ?? "main",
    currency: "BCH",
    outputs: params.outputs,
    time: now.toISOString(),
    expires: expires.toISOString(),
    memo: params.memo,
    paymentUrl: `${params.appUrl}/api/pay/${params.invoiceId}`,
    paymentId: params.invoiceId,
  };
}

export function jppUri(appUrl: string, invoiceId: string): string {
  const paymentUrl = `${appUrl}/api/pay/${invoiceId}`;
  return `bitcoincash:?r=${encodeURIComponent(paymentUrl)}`;
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Payout.cash — Automated royalty splits for Bitcoin Cash",
  description:
    "One invoice, many recipients, paid atomically on-chain. Automated royalty and revenue splits for BCH.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

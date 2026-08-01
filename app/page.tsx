export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24">
      <p className="text-sm font-medium uppercase tracking-widest text-brand">
        Payout.cash
      </p>
      <h1 className="mt-4 text-5xl font-bold tracking-tight">
        Automated royalty splits for Bitcoin Cash.
      </h1>
      <p className="mt-6 text-lg text-slate-600 dark:text-slate-300">
        One invoice, many recipients, paid atomically on-chain. No custody, no
        reconciliation, no delay.
      </p>

      <div className="mt-10 flex gap-3">
        <a
          href="/signup"
          className="rounded-lg bg-brand px-5 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Start free
        </a>
        <a
          href="https://github.com/iammelvz/payout-cash"
          className="rounded-lg border border-slate-300 px-5 py-3 font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
        >
          View on GitHub
        </a>
      </div>

      <section className="mt-16 grid gap-6 sm:grid-cols-3">
        <Feature
          title="Atomic"
          body="Every recipient is paid in a single transaction. All succeed or none do."
        />
        <Feature
          title="Non-custodial"
          body="Funds never touch our servers. Buyers pay recipients directly on-chain."
        />
        <Feature
          title="One API call"
          body="POST /invoices with your split rule. We return a JPP URL and QR code."
        />
      </section>
    </main>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{body}</p>
    </div>
  );
}

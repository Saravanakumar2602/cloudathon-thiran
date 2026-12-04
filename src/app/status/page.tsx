import Link from "next/link";

export const dynamic = "force-dynamic";

export default function StatusPage() {
  const serverTime = new Date().toISOString();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pb-12 pt-28 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Service Status</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Deployment availability check for Cloudathon 2027.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink hover:border-royal hover:bg-royal-soft hover:text-royal"
        >
          Back to Home
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-canvas-soft p-4">
            <dt className="text-xs uppercase tracking-wider text-ink-muted">
              Application Health
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-emerald-700">
              Operational
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 bg-canvas-soft p-4">
            <dt className="text-xs uppercase tracking-wider text-ink-muted">
              Checked At (UTC)
            </dt>
            <dd className="mt-1 font-mono text-sm text-ink">
              {serverTime}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

import Link from "next/link";

export const dynamic = "force-dynamic";

export default function StatusPage() {
  const serverTime = new Date().toISOString();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Service Status</h1>
          <p className="mt-1 text-sm text-slate-400">
            Deployment availability check for Cloudathon 2027.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm text-slate-200 hover:border-slate-500 hover:bg-slate-900"
        >
          Back to Home
        </Link>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#060913] p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Application Health
            </dt>
            <dd className="mt-1 font-mono text-sm text-emerald-400">
              Operational
            </dd>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#060913] p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Checked At (UTC)
            </dt>
            <dd className="mt-1 font-mono text-sm text-slate-200">
              {serverTime}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

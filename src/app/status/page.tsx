import Link from "next/link";

export const dynamic = "force-dynamic";

export default function StatusPage() {
  const serverTime = new Date().toISOString();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Server Status</h1>
          <p className="mt-1 text-sm text-slate-400">
            Server-rendered route verifying dynamic SSR and App Router
            navigation.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm text-slate-200 hover:border-slate-500 hover:bg-slate-900"
        >
          Back to Home
        </Link>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              App Name
            </dt>
            <dd className="mt-1 font-medium text-white">
              {process.env.NEXT_PUBLIC_APP_NAME ?? "Cloudathon Thiran Test App"}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Node Environment
            </dt>
            <dd className="mt-1 font-mono text-sm text-emerald-400">
              {process.env.NODE_ENV}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Node Runtime
            </dt>
            <dd className="mt-1 font-mono text-sm text-sky-400">
              {process.version}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
            <dt className="text-xs uppercase tracking-wider text-slate-400">
              Last Server Render (UTC)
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

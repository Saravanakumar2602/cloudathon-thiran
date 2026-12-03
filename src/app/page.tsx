import Link from "next/link";
import TestWorkbench from "@/components/TestWorkbench";

export default function HomePage() {
  const appName =
    process.env.NEXT_PUBLIC_APP_NAME ?? "Cloudathon Thiran Test App";

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Next.js App Router • TypeScript • Tailwind CSS
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {appName}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-300">
          This starter test application is structured with the{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-sm text-sky-300">
            src/app
          </code>{" "}
          directory, API routes, and reusable client components so future
          features can be added cleanly.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/status"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
          >
            View Server Status Page
          </Link>
          <a
            href="/api/health"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
          >
            Open /api/health JSON
          </a>
        </div>
      </section>

      <TestWorkbench />

      <section className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-6">
        <h2 className="text-base font-semibold text-white">
          Project Structure for Future Expansion
        </h2>
        <div className="mt-4 grid gap-4 text-sm text-slate-300 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <p className="font-mono text-xs text-sky-400">src/app/</p>
            <p className="mt-1 text-slate-400">
              Add new pages and layouts using Next.js App Router conventions.
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <p className="font-mono text-xs text-sky-400">src/app/api/</p>
            <p className="mt-1 text-slate-400">
              Add backend Route Handlers alongside{" "}
              <code className="text-slate-200">/api/health</code>.
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <p className="font-mono text-xs text-sky-400">src/components/</p>
            <p className="mt-1 text-slate-400">
              Place shared UI modules and client interactive components here.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

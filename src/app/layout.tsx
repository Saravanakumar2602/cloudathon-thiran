import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cloudathon Thiran — Next.js Test App",
  description:
    "Next.js App Router starter and test workbench ready for future features.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-semibold tracking-tight text-white"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sm font-bold text-sky-400 ring-1 ring-sky-500/40">
                CT
              </span>
              <span>Cloudathon Thiran</span>
            </Link>

            <nav className="flex items-center gap-5 text-sm text-slate-300">
              <Link
                href="/"
                className="transition-colors hover:text-white"
              >
                Home
              </Link>
              <Link
                href="/status"
                className="transition-colors hover:text-white"
              >
                Status
              </Link>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
              >
                /api/health
              </a>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { EVENT_BRANDING } from "@/data/event";
import { getAdminSession } from "@/lib/auth/admin-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <section className="relative overflow-hidden bg-canvas-soft pb-16 pt-28 sm:pb-24 sm:pt-32">
      <div className="relative mx-auto max-w-md px-4 sm:px-6">
        <div className="mb-6 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-crimson">
            {EVENT_BRANDING.fullTitle}
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
            Admin Portal
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {EVENT_BRANDING.institution} • {EVENT_BRANDING.department}
          </p>
        </div>

        <AdminLoginForm />
      </div>
    </section>
  );
}

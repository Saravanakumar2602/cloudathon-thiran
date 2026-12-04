import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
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
    <div className="bg-canvas-soft">
      <PageHeader
        eyebrow={EVENT_BRANDING.fullTitle}
        eyebrowSecondary={EVENT_BRANDING.institution}
        title="Admin Portal"
        description={`Authorized committee sign-in for ${EVENT_BRANDING.department} organizers.`}
        maxWidth="4xl"
        compact
        badges={
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-glacier-ice/25 bg-white/10 px-3 py-1.5 font-medium text-white backdrop-blur-sm">
            <Lock className="h-3.5 w-3.5 text-glacier-sky" aria-hidden="true" />
            Protected Committee Access
          </span>
        }
      />

      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-md px-4 sm:px-6">
          <AdminLoginForm />
        </div>
      </section>
    </div>
  );
}

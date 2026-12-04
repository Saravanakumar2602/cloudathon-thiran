"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const body = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setError(body?.error || "Invalid credentials.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-glacier-mist/80 bg-white p-6 shadow-sm sm:p-7"
    >
      <div className="flex items-center gap-3.5 border-b border-glacier-mist/70 pb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-royal/25 bg-royal-soft text-royal">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Committee Sign In
          </h2>
          <p className="text-xs text-ink-muted">
            Authorized Cloudathon 2027 organizers only
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-crimson/30 bg-crimson-soft px-3.5 py-2.5 text-xs text-crimson-dark"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-crimson"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-username"
          className="block text-sm font-medium text-ink"
        >
          Username
        </label>
        <input
          id="admin-username"
          name="username"
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter admin username"
          className="w-full rounded-lg border border-glacier-mist bg-white px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted/60 focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="block text-sm font-medium text-ink"
        >
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter admin password"
          className="w-full rounded-lg border border-glacier-mist bg-white px-3.5 py-2.5 text-sm text-ink placeholder-ink-muted/60 focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-royal px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-royal-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-royal disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Signing in...</span>
          </>
        ) : (
          <span>Sign In to Dashboard</span>
        )}
      </button>
    </form>
  );
}

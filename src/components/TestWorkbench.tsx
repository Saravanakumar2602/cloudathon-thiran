"use client";

import { useState } from "react";

interface HealthResponse {
  status: string;
  app: string;
  environment: string;
  timestamp: string;
  runtime?: {
    node: string;
    platform: string;
  };
}

export default function TestWorkbench() {
  const [count, setCount] = useState(0);
  const [noteInput, setNoteInput] = useState("");
  const [notes, setNotes] = useState<string[]>([
    "App Router (src/app) initialized",
    "API Route (/api/health) ready for testing",
  ]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);

  async function checkHealth() {
    setLoadingHealth(true);
    setHealthError(null);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data: HealthResponse = await res.json();
      setHealth(data);
    } catch (err) {
      setHealthError(
        err instanceof Error ? err.message : "Failed to reach /api/health"
      );
    } finally {
      setLoadingHealth(false);
    }
  }

  function handleAddNote(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    setNotes((prev) => [trimmed, ...prev]);
    setNoteInput("");
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* API Health Check Card */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              API Health Check
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Test the Next.js Route Handler at{" "}
              <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-sky-300">
                GET /api/health
              </code>
            </p>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            disabled={loadingHealth}
            className="rounded-lg bg-sky-500 px-3.5 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingHealth ? "Checking..." : "Ping API"}
          </button>
        </div>

        <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/80 p-4 font-mono text-xs text-slate-300">
          {healthError ? (
            <p className="text-rose-400">Error: {healthError}</p>
          ) : health ? (
            <pre className="overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(health, null, 2)}
            </pre>
          ) : (
            <p className="text-slate-500">
              Click &quot;Ping API&quot; to verify the backend route response.
            </p>
          )}
        </div>
      </section>

      {/* Interactive State Sandbox Card */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-lg font-semibold text-white">
          Client State Sandbox
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Verify React 19 client hydration and interactive state updates.
        </p>

        <div className="mt-5 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-4 py-3">
          <span className="text-sm text-slate-300">
            Test Counter:{" "}
            <strong className="ml-1 font-mono text-base text-sky-400">
              {count}
            </strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCount((c) => c - 1)}
              className="rounded-md border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:border-slate-500"
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => setCount(0)}
              className="rounded-md border border-slate-700 px-3 py-1 text-sm text-slate-400 hover:border-slate-500 hover:text-slate-200"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setCount((c) => c + 1)}
              className="rounded-md bg-emerald-500 px-3 py-1 text-sm font-medium text-slate-950 hover:bg-emerald-400"
            >
              +1
            </button>
          </div>
        </div>

        <form onSubmit={handleAddNote} className="mt-4 flex gap-2">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Add a quick test note..."
            className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Add
          </button>
        </form>

        <ul className="mt-4 space-y-2">
          {notes.map((note, idx) => (
            <li
              key={`${idx}-${note}`}
              className="flex items-center justify-between rounded-md border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs text-slate-300"
            >
              <span>{note}</span>
              <button
                type="button"
                onClick={() =>
                  setNotes((prev) => prev.filter((_, i) => i !== idx))
                }
                className="text-slate-500 hover:text-rose-400"
                aria-label="Remove note"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

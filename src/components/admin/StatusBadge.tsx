interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  registered: "border-blue-200 bg-blue-50 text-blue-800",
  "pending review": "border-amber-200 bg-amber-50 text-amber-800",
  shortlisted: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status.trim().toLowerCase();
  const style =
    STATUS_STYLES[normalized] ??
    "border-slate-200 bg-canvas-muted text-ink-body";

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${style}`}
    >
      {status || "Registered"}
    </span>
  );
}

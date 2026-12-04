interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  registered: "border-sky-500/35 bg-sky-500/10 text-sky-300",
  "pending review": "border-amber-500/35 bg-amber-500/10 text-amber-300",
  shortlisted: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  rejected: "border-rose-500/35 bg-rose-500/10 text-rose-300",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status.trim().toLowerCase();
  const style =
    STATUS_STYLES[normalized] ??
    "border-slate-700 bg-slate-800 text-slate-300";

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${style}`}
    >
      {status || "Registered"}
    </span>
  );
}

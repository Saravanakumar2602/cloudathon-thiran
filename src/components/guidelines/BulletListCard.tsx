import { CheckCircle2 } from "lucide-react";

interface BulletListCardProps {
  items: readonly string[];
  numbered?: boolean;
  accent?: "sky" | "violet";
  columns?: 1 | 2;
}

export default function BulletListCard({
  items,
  numbered = false,
  accent = "sky",
  columns = 1,
}: BulletListCardProps) {
  const gridClass = columns === 2 ? "grid gap-3 sm:grid-cols-2" : "space-y-3";
  const accentText = accent === "violet" ? "text-violet-300" : "text-sky-400";
  const badgeStyle =
    accent === "violet"
      ? "border-violet-500/30 bg-violet-500/10 text-violet-300"
      : "border-sky-500/30 bg-sky-500/10 text-sky-300";

  return (
    <ul className={gridClass}>
      {items.map((item, idx) => (
        <li
          key={item}
          className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#060913]/75 px-4 py-3 text-sm leading-relaxed text-slate-200"
        >
          {numbered ? (
            <span
              className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border font-mono text-[11px] font-semibold ${badgeStyle}`}
            >
              {idx + 1}
            </span>
          ) : (
            <CheckCircle2
              className={`mt-0.5 h-4 w-4 shrink-0 ${accentText}`}
              aria-hidden="true"
            />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

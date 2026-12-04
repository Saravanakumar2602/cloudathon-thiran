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
  const accentText =
    accent === "violet" ? "text-crimson" : "text-royal";
  const badgeStyle =
    accent === "violet"
      ? "border-crimson/25 bg-crimson-soft text-crimson"
      : "border-royal/25 bg-royal-soft text-royal";

  return (
    <ul className={gridClass}>
      {items.map((item, idx) => (
        <li
          key={item}
          className="flex items-start gap-3 rounded-xl border border-glacier-mist/70 bg-canvas-soft px-4 py-3 text-sm leading-relaxed text-ink-body"
        >
          {numbered ? (
            <span
              className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-semibold ${badgeStyle}`}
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

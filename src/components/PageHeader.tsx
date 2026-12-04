import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  eyebrowSecondary?: string;
  title: string;
  description: ReactNode;
  badges?: ReactNode;
  maxWidth?: "4xl" | "7xl";
  compact?: boolean;
}

export default function PageHeader({
  eyebrow,
  eyebrowSecondary,
  title,
  description,
  badges,
  maxWidth = "7xl",
  compact = false,
}: PageHeaderProps) {
  const containerClass =
    maxWidth === "4xl" ? "max-w-4xl" : "max-w-7xl";
  const paddingClass = compact ? "py-6 sm:py-8" : "py-12 sm:py-16";

  return (
    <section className={`relative overflow-hidden border-b border-glacier-teal/25 bg-gradient-to-br from-[#0b2a33] via-[#11414d] to-[#165969] ${paddingClass} text-glacier-ice`}>
      {/* Subtle architectural grid & radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(155, 227, 239, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(155, 227, 239, 0.14) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-royal/30 blur-3xl"
      />

      <div className={`relative mx-auto ${containerClass} px-4 sm:px-6 lg:px-8`}>
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-semibold uppercase tracking-[0.16em] text-glacier-sky">
              {eyebrow}
            </span>
            {eyebrowSecondary && (
              <>
                <span className="text-glacier-ice/40" aria-hidden="true">
                  •
                </span>
                <span className="font-medium text-glacier-ice/85">
                  {eyebrowSecondary}
                </span>
              </>
            )}
          </div>

          <h1
            className={`mt-2 font-display font-bold tracking-tight text-white ${
              compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"
            }`}
          >
            {title}
          </h1>

          <p
            className={`leading-relaxed text-glacier-ice/90 ${
              compact ? "mt-2 text-sm" : "mt-3 text-sm sm:text-base"
            }`}
          >
            {description}
          </p>

          {badges && (
            <div className={`${compact ? "mt-4" : "mt-6"} flex flex-wrap gap-2.5 text-xs`}>
              {badges}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

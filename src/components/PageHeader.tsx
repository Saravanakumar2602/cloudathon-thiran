import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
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
  const paddingClass = compact ? "py-6 sm:py-7" : "py-8 sm:py-10";

  return (
    <section
      className={`border-b border-glacier-mist/70 bg-canvas ${paddingClass}`}
    >
      <div className={`mx-auto ${containerClass} px-4 sm:px-6 lg:px-8`}>
        <div className="max-w-3xl">
          {(eyebrow || eyebrowSecondary) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {eyebrow && (
                <span className="font-mono font-semibold uppercase tracking-[0.16em] text-crimson">
                  {eyebrow}
                </span>
              )}
              {eyebrow && eyebrowSecondary && (
                <span className="text-ink-muted/60" aria-hidden="true">
                  •
                </span>
              )}
              {eyebrowSecondary && (
                <span className="font-medium text-ink-muted">
                  {eyebrowSecondary}
                </span>
              )}
            </div>
          )}

          <h1
            className={`mt-1.5 font-display font-bold tracking-tight text-ink ${
              compact ? "text-2xl sm:text-3xl" : "text-2xl sm:text-3xl lg:text-4xl"
            }`}
          >
            {title}
          </h1>

          <p
            className={`leading-relaxed text-ink-body ${
              compact ? "mt-2 text-sm" : "mt-2.5 text-sm sm:text-base"
            }`}
          >
            {description}
          </p>

          {badges && (
            <div
              className={`${compact ? "mt-4" : "mt-5"} flex flex-wrap gap-2 text-xs`}
            >
              {badges}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

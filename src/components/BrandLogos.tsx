import Image from "next/image";
import { EVENT_BRANDING } from "@/data/event";

interface BrandLogosProps {
  compact?: boolean;
}

/**
 * Displays the official transparent Thiran 2027 logo on a contrasting dark slate pill.
 */
export default function BrandLogos({ compact = false }: BrandLogosProps) {
  const { event } = EVENT_BRANDING.logos;
  const heightClass = compact ? "h-9 w-auto" : "h-12 w-auto";

  return (
    <div className="inline-flex items-center rounded-lg border border-glacier-teal/30 bg-glacier-ink px-3 py-1.5 shadow-sm">
      <Image
        src={event.src}
        alt={event.alt}
        width={event.width}
        height={event.height}
        unoptimized
        className={heightClass}
      />
    </div>
  );
}

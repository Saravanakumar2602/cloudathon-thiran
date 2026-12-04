import Image from "next/image";
import { EVENT_BRANDING } from "@/data/event";

interface BrandLogosProps {
  compact?: boolean;
}

/**
 * Displays replaceable institutional and event logo placeholders from /public/images.
 */
export default function BrandLogos({ compact = false }: BrandLogosProps) {
  const { institution, event } = EVENT_BRANDING.logos;
  const heightClass = compact ? "h-8 w-auto" : "h-10 w-auto";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="rounded-lg border border-slate-800/90 bg-slate-900/70 p-1.5">
        <Image
          src={institution.src}
          alt={institution.alt}
          width={institution.width}
          height={institution.height}
          unoptimized
          className={heightClass}
        />
      </div>
      <div className="rounded-lg border border-slate-800/90 bg-slate-900/70 p-1.5">
        <Image
          src={event.src}
          alt={event.alt}
          width={event.width}
          height={event.height}
          unoptimized
          className={heightClass}
        />
      </div>
    </div>
  );
}

import Link from "next/link";
import { CheckCircle2, Clock, Download, FileText } from "lucide-react";
import type { PptTemplateStatus } from "@/lib/resources";

interface OfficialPptTemplateCardProps {
  template: PptTemplateStatus;
}

function PptSlideBadgeIcon() {
  return (
    <div
      className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-crimson/25 bg-gradient-to-br from-[#d42d47] to-[#9f1239] p-2.5 shadow-md"
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        fill="none"
        className="h-7 w-7"
      >
        <rect
          x="10"
          y="5"
          width="17"
          height="22"
          rx="2.5"
          fill="#FFFFFF"
          fillOpacity="0.2"
          stroke="#FFFFFF"
          strokeOpacity="0.75"
          strokeWidth="1.4"
        />
        <rect x="4" y="8.5" width="15" height="15" rx="2.5" fill="#FFFFFF" />
        <path
          d="M8.8 19.2V12.8H11.6C13.1 12.8 14 13.6 14 14.9C14 16.2 13.1 17 11.6 17H10.3V19.2H8.8ZM10.3 15.7H11.5C12.2 15.7 12.6 15.4 12.6 14.9C12.6 14.4 12.2 14.1 11.5 14.1H10.3V15.7Z"
          fill="#9f1239"
        />
        <path
          d="M21 12H24.5M21 16H24.5M21 20H23.2"
          stroke="#FFFFFF"
          strokeOpacity="0.9"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function OfficialPptTemplateCard({
  template,
}: OfficialPptTemplateCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-glacier-mist/80 bg-white shadow-sm">
      <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between lg:p-7">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <PptSlideBadgeIcon />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-crimson/25 bg-crimson-soft px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-crimson">
                  .PPTX Template
                </span>
                {template.available ? (
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700">
                    Direct Download • No Login Required
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-800">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Coming Soon
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-ink sm:text-xl">
                Cloudathon 2027 Official Presentation Deck
              </h3>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink-body sm:text-base">
            {template.instruction}
          </p>

          <ul className="grid gap-3 text-xs text-ink-body sm:grid-cols-2">
            <li className="flex items-start gap-2.5 rounded-xl border border-glacier-mist/70 bg-canvas-soft p-3.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-royal"
                aria-hidden="true"
              />
              <span>
                Final presentation must contain a{" "}
                <strong className="text-ink">
                  maximum of {template.maxSlides} slides
                </strong>
                , as specified in the official guidelines.
              </span>
            </li>
            <li className="flex items-start gap-2.5 rounded-xl border border-glacier-mist/70 bg-canvas-soft p-3.5">
              <FileText
                className="mt-0.5 h-4 w-4 shrink-0 text-crimson"
                aria-hidden="true"
              />
              <span>
                Once your deck is ready, submit it through the{" "}
                <Link
                  href="/submit"
                  className="font-semibold text-royal underline-offset-2 hover:underline"
                >
                  Submit PPT
                </Link>{" "}
                portal.
              </span>
            </li>
          </ul>
        </div>

        {/* Download or Coming Soon Action Panel */}
        <div className="flex shrink-0 flex-col items-stretch justify-center gap-3 rounded-2xl border border-glacier-teal/30 bg-gradient-to-br from-[#0b2a33] via-[#11414d] to-[#165969] p-5 text-white shadow-md lg:w-80">
          {template.available && template.href ? (
            <>
              <div className="flex items-center justify-between text-[11px] font-mono text-glacier-sky">
                <span>OFFICIAL DECK</span>
                <span>MAX {template.maxSlides} SLIDES</span>
              </div>
              <a
                href={template.href}
                download={template.downloadFilename}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-glacier-sky px-5 py-3 text-sm font-semibold text-glacier-ink shadow-sm transition-colors hover:bg-glacier-ice focus:outline-none focus-visible:ring-2 focus-visible:ring-glacier-sky"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PPT Template</span>
              </a>
              <p className="truncate text-center font-mono text-[11px] text-glacier-ice/80">
                {template.downloadFilename}
                {template.fileSizeLabel ? ` • ${template.fileSizeLabel}` : ""}
              </p>
            </>
          ) : (
            <>
              <div
                aria-disabled="true"
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-glacier-ice/25 bg-white/10 px-5 py-3 text-sm font-semibold text-glacier-ice/80"
              >
                <Clock className="h-4 w-4 text-glacier-sky" aria-hidden="true" />
                <span>Coming Soon</span>
              </div>
              <p className="text-center text-xs text-glacier-ice/80">
                The organizing committee will upload the official{" "}
                <code className="font-mono text-glacier-sky">.pptx</code>{" "}
                template shortly.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

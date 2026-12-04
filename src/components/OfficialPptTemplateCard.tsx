import Link from "next/link";
import { CheckCircle2, Clock, Download, FileText } from "lucide-react";
import type { PptTemplateStatus } from "@/lib/resources";

interface OfficialPptTemplateCardProps {
  template: PptTemplateStatus;
}

function PowerPointIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className="h-10 w-10 shrink-0"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="8"
        fill="#1E1B2E"
        stroke="#F97316"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <rect x="13" y="10" width="18" height="20" rx="2.5" fill="#EA580C" fillOpacity="0.22" stroke="#FB923C" strokeWidth="1.3" />
      <rect x="7" y="13" width="14" height="14" rx="2.5" fill="#EA580C" />
      <path
        d="M11.8 23.2V16.8H14.5C15.9 16.8 16.8 17.6 16.8 18.9C16.8 20.2 15.9 21 14.5 21H13.1V23.2H11.8ZM13.1 19.9H14.4C15.1 19.9 15.5 19.5 15.5 18.9C15.5 18.3 15.1 17.9 14.4 17.9H13.1V19.9Z"
        fill="#FFFFFF"
      />
      <path d="M23.5 15.5H28M23.5 19.5H28M23.5 23.5H26.5" stroke="#FDBA74" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export default function OfficialPptTemplateCard({
  template,
}: OfficialPptTemplateCardProps) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#0b1120]/95 p-6 shadow-xl sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <PowerPointIcon />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-orange-300">
                  .PPTX Template
                </span>
                {template.available ? (
                  <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                    Direct Download • No Login Required
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-300">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Coming Soon
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-white sm:text-xl">
                Cloudathon 2027 Official Presentation Deck
              </h3>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
            {template.instruction}
          </p>

          <ul className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                aria-hidden="true"
              />
              <span>
                Final presentation must contain a{" "}
                <strong className="text-white">
                  maximum of {template.maxSlides} slides
                </strong>
                , as specified in the official guidelines.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FileText
                className="mt-0.5 h-4 w-4 shrink-0 text-violet-300"
                aria-hidden="true"
              />
              <span>
                Separate from team upload: once your deck is ready, submissions
                will be handled under{" "}
                <Link
                  href="/submit"
                  className="font-medium text-sky-400 underline-offset-2 hover:underline"
                >
                  Submit PPT
                </Link>
                .
              </span>
            </li>
          </ul>
        </div>

        {/* Download or Coming Soon Action Panel */}
        <div className="flex shrink-0 flex-col items-stretch gap-2.5 rounded-xl border border-slate-800 bg-[#060913]/90 p-5 lg:w-72">
          {template.available && template.href ? (
            <>
              <a
                href={template.href}
                download={template.downloadFilename}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PPT Template</span>
              </a>
              <p className="text-center font-mono text-[11px] text-slate-400">
                {template.downloadFilename}
                {template.fileSizeLabel ? ` • ${template.fileSizeLabel}` : ""}
              </p>
            </>
          ) : (
            <>
              <div
                aria-disabled="true"
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-400"
              >
                <Clock className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>Coming Soon</span>
              </div>
              <p className="text-center text-xs text-slate-400">
                The organizing committee will upload the official{" "}
                <code className="font-mono text-slate-300">.pptx</code>{" "}
                template shortly.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

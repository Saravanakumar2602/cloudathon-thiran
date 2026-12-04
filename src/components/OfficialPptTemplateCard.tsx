import Link from "next/link";
import { CheckCircle2, Clock, Download, FileText, Presentation } from "lucide-react";
import type { PptTemplateStatus } from "@/lib/resources";

interface OfficialPptTemplateCardProps {
  template: PptTemplateStatus;
}

export default function OfficialPptTemplateCard({
  template,
}: OfficialPptTemplateCardProps) {
  return (
    <div className="rounded-2xl border border-glacier-mist/80 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-royal/25 bg-royal-soft text-royal">
              <Presentation className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-royal/25 bg-royal-soft px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-royal">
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
              <h3 className="mt-1.5 font-display text-lg font-semibold text-ink sm:text-xl">
                Cloudathon 2027 Official Presentation Deck
              </h3>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink-body sm:text-base">
            {template.instruction}
          </p>

          <ul className="grid gap-2.5 text-xs text-ink-body sm:grid-cols-2">
            <li className="flex items-start gap-2 rounded-xl border border-glacier-mist/60 bg-canvas-soft p-3">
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
            <li className="flex items-start gap-2 rounded-xl border border-glacier-mist/60 bg-canvas-soft p-3">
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
        <div className="flex shrink-0 flex-col items-stretch gap-2.5 rounded-xl border border-glacier-mist/80 bg-canvas-soft p-5 lg:w-72">
          {template.available && template.href ? (
            <>
              <a
                href={template.href}
                download={template.downloadFilename}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-royal px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-royal-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-royal"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download PPT Template</span>
              </a>
              <p className="text-center font-mono text-[11px] text-ink-muted">
                {template.downloadFilename}
                {template.fileSizeLabel ? ` • ${template.fileSizeLabel}` : ""}
              </p>
            </>
          ) : (
            <>
              <div
                aria-disabled="true"
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-glacier-mist bg-canvas-muted px-5 py-3 text-sm font-semibold text-ink-muted"
              >
                <Clock className="h-4 w-4 text-royal" aria-hidden="true" />
                <span>Coming Soon</span>
              </div>
              <p className="text-center text-xs text-ink-muted">
                The organizing committee will upload the official{" "}
                <code className="font-mono text-ink">.pptx</code>{" "}
                template shortly.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

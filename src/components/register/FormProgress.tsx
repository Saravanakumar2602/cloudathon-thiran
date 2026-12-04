import { Check } from "lucide-react";
import type { RegistrationStep } from "@/types/registration";

export interface StepDefinition {
  step: RegistrationStep;
  shortTitle: string;
  title: string;
}

export const REGISTRATION_STEPS: StepDefinition[] = [
  { step: 1, shortTitle: "Team", title: "Team Information" },
  { step: 2, shortTitle: "Leader", title: "Team Leader" },
  { step: 3, shortTitle: "Members", title: "Team Members" },
  { step: 4, shortTitle: "Review", title: "Review & Confirm" },
];

interface FormProgressProps {
  currentStep: RegistrationStep;
  maxVisitedStep: RegistrationStep;
  onStepSelect: (step: RegistrationStep) => void;
}

export default function FormProgress({
  currentStep,
  maxVisitedStep,
  onStepSelect,
}: FormProgressProps) {
  return (
    <nav aria-label="Registration steps" className="mb-8">
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {REGISTRATION_STEPS.map((item) => {
          const isActive = item.step === currentStep;
          const isCompleted = item.step < currentStep;
          const canNavigate = item.step <= maxVisitedStep && item.step !== currentStep;

          return (
            <li key={item.step}>
              <button
                type="button"
                disabled={!canNavigate}
                onClick={() => {
                  if (canNavigate) onStepSelect(item.step);
                }}
                aria-current={isActive ? "step" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                  isActive
                    ? "border-royal bg-royal-soft text-ink shadow-sm"
                    : isCompleted
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-emerald-400"
                    : canNavigate
                    ? "border-slate-300 bg-white text-ink hover:border-slate-400"
                    : "cursor-default border-slate-200 bg-canvas-muted text-ink-muted"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold ${
                    isActive
                      ? "bg-royal text-white"
                      : isCompleted
                      ? "border border-emerald-300 bg-emerald-100 text-emerald-800"
                      : "border border-slate-300 bg-white text-ink-muted"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    item.step
                  )}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    Step 0{item.step}
                  </p>
                  <p className="truncate text-xs font-semibold sm:text-sm">
                    <span className="sm:hidden">{item.shortTitle}</span>
                    <span className="hidden sm:inline">{item.title}</span>
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

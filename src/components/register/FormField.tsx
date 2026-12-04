import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export const INPUT_BASE_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder-slate-400 transition-colors focus:border-royal focus:outline-none focus:ring-1 focus:ring-royal disabled:cursor-not-allowed disabled:bg-canvas-muted disabled:opacity-60";

export const INPUT_ERROR_CLASS =
  "border-rose-500 focus:border-rose-600 focus:ring-rose-500";

export function getControlClass(hasError: boolean): string {
  return hasError ? `${INPUT_BASE_CLASS} ${INPUT_ERROR_CLASS}` : INPUT_BASE_CLASS;
}

export default function FormField({
  id,
  label,
  required = true,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
          {required && (
            <span className="ml-1 text-crimson" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {hint && <span className="text-xs text-ink-muted">{hint}</span>}
      </div>

      {children}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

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
  "w-full rounded-lg border border-slate-700/90 bg-[#060913] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition-colors focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-60";

export const INPUT_ERROR_CLASS =
  "border-rose-500/80 focus:border-rose-400 focus:ring-rose-400";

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
        <label htmlFor={id} className="block text-sm font-medium text-slate-200">
          {label}
          {required && (
            <span className="ml-1 text-sky-400" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>

      {children}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-rose-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

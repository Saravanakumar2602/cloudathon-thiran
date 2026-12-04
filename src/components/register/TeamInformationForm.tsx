import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { PROJECT_DOMAINS } from "@/data/event";
import FormField, { getControlClass } from "@/components/register/FormField";
import type { TeamRegistrationFormData } from "@/types/registration";

interface TeamInformationFormProps {
  register: UseFormRegister<TeamRegistrationFormData>;
  errors: FieldErrors<TeamRegistrationFormData>["teamInfo"];
}

export default function TeamInformationForm({
  register,
  errors,
}: TeamInformationFormProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800/80 pb-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-sky-400">
          Step 1 of 4
        </p>
        <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
          Team Information
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Provide your unique team name, project title, domain selection, and
          real-world problem statement.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="teamName"
          label="Team Name"
          error={errors?.teamName?.message}
        >
          <input
            id="teamName"
            type="text"
            placeholder="e.g., CloudForge Collective"
            aria-invalid={Boolean(errors?.teamName)}
            aria-describedby={errors?.teamName ? "teamName-error" : undefined}
            className={getControlClass(Boolean(errors?.teamName))}
            {...register("teamInfo.teamName")}
          />
        </FormField>

        <FormField
          id="projectDomain"
          label="Project Domain"
          error={errors?.projectDomain?.message}
        >
          <select
            id="projectDomain"
            aria-invalid={Boolean(errors?.projectDomain)}
            aria-describedby={
              errors?.projectDomain ? "projectDomain-error" : undefined
            }
            className={getControlClass(Boolean(errors?.projectDomain))}
            {...register("teamInfo.projectDomain")}
          >
            <option value="">Select an official domain...</option>
            {PROJECT_DOMAINS.map((domain, index) => (
              <option key={domain.code} value={domain.title}>
                {index + 1}. {domain.title}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField
        id="projectTitle"
        label="Project Title"
        error={errors?.projectTitle?.message}
      >
        <input
          id="projectTitle"
          type="text"
          placeholder="e.g., Resilient Serverless Flood Early-Warning Platform"
          aria-invalid={Boolean(errors?.projectTitle)}
          aria-describedby={
            errors?.projectTitle ? "projectTitle-error" : undefined
          }
          className={getControlClass(Boolean(errors?.projectTitle))}
          {...register("teamInfo.projectTitle")}
        />
      </FormField>

      <FormField
        id="problemStatement"
        label="Problem Statement"
        hint="Minimum 20 characters"
        error={errors?.problemStatement?.message}
      >
        <textarea
          id="problemStatement"
          rows={5}
          placeholder="Describe the real-world problem your team is solving, the target cloud approach, and alignment with the UN SDGs..."
          aria-invalid={Boolean(errors?.problemStatement)}
          aria-describedby={
            errors?.problemStatement ? "problemStatement-error" : undefined
          }
          className={getControlClass(Boolean(errors?.problemStatement))}
          {...register("teamInfo.problemStatement")}
        />
      </FormField>
    </div>
  );
}

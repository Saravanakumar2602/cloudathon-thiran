import type { FieldErrors, UseFormRegister } from "react-hook-form";
import FormField, { getControlClass } from "@/components/register/FormField";
import {
  YEAR_OF_STUDY_OPTIONS,
  type TeamRegistrationFormData,
} from "@/types/registration";

interface TeamLeaderFormProps {
  register: UseFormRegister<TeamRegistrationFormData>;
  errors: FieldErrors<TeamRegistrationFormData>["leader"];
}

export default function TeamLeaderForm({
  register,
  errors,
}: TeamLeaderFormProps) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800/80 pb-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-sky-400">
          Step 2 of 4
        </p>
        <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
          Team Leader Information
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Every team must nominate one Team Leader (counted as Member 1 of your
          4–6 member team).
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="leader-fullName"
          label="Full Name"
          error={errors?.fullName?.message}
        >
          <input
            id="leader-fullName"
            type="text"
            placeholder="e.g., Ananya Krishnan"
            aria-invalid={Boolean(errors?.fullName)}
            aria-describedby={
              errors?.fullName ? "leader-fullName-error" : undefined
            }
            className={getControlClass(Boolean(errors?.fullName))}
            {...register("leader.fullName")}
          />
        </FormField>

        <FormField
          id="leader-registerNumber"
          label="College Register Number"
          error={errors?.registerNumber?.message}
        >
          <input
            id="leader-registerNumber"
            type="text"
            placeholder="e.g., 722823104001"
            aria-invalid={Boolean(errors?.registerNumber)}
            aria-describedby={
              errors?.registerNumber ? "leader-registerNumber-error" : undefined
            }
            className={getControlClass(Boolean(errors?.registerNumber))}
            {...register("leader.registerNumber")}
          />
        </FormField>
      </div>

      <FormField
        id="leader-collegeName"
        label="College Name"
        error={errors?.collegeName?.message}
      >
        <input
          id="leader-collegeName"
          type="text"
          placeholder="e.g., Sri Eshwar College of Engineering"
          aria-invalid={Boolean(errors?.collegeName)}
          aria-describedby={
            errors?.collegeName ? "leader-collegeName-error" : undefined
          }
          className={getControlClass(Boolean(errors?.collegeName))}
          {...register("leader.collegeName")}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="leader-department"
          label="Department"
          error={errors?.department?.message}
        >
          <input
            id="leader-department"
            type="text"
            placeholder="e.g., IT / CSBS / CSE"
            aria-invalid={Boolean(errors?.department)}
            aria-describedby={
              errors?.department ? "leader-department-error" : undefined
            }
            className={getControlClass(Boolean(errors?.department))}
            {...register("leader.department")}
          />
        </FormField>

        <FormField
          id="leader-yearOfStudy"
          label="Year of Study"
          error={errors?.yearOfStudy?.message}
        >
          <select
            id="leader-yearOfStudy"
            aria-invalid={Boolean(errors?.yearOfStudy)}
            aria-describedby={
              errors?.yearOfStudy ? "leader-yearOfStudy-error" : undefined
            }
            className={getControlClass(Boolean(errors?.yearOfStudy))}
            {...register("leader.yearOfStudy")}
          >
            <option value="">Select year...</option>
            {YEAR_OF_STUDY_OPTIONS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="leader-email"
          label="Email Address"
          error={errors?.email?.message}
        >
          <input
            id="leader-email"
            type="email"
            placeholder="e.g., leader@college.edu"
            aria-invalid={Boolean(errors?.email)}
            aria-describedby={errors?.email ? "leader-email-error" : undefined}
            className={getControlClass(Boolean(errors?.email))}
            {...register("leader.email")}
          />
        </FormField>

        <FormField
          id="leader-mobileNumber"
          label="Mobile Number"
          hint="10-digit mobile"
          error={errors?.mobileNumber?.message}
        >
          <input
            id="leader-mobileNumber"
            type="tel"
            placeholder="e.g., 9876543210"
            aria-invalid={Boolean(errors?.mobileNumber)}
            aria-describedby={
              errors?.mobileNumber ? "leader-mobileNumber-error" : undefined
            }
            className={getControlClass(Boolean(errors?.mobileNumber))}
            {...register("leader.mobileNumber")}
          />
        </FormField>
      </div>
    </div>
  );
}

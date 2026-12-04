import { Plus, Trash2, Users } from "lucide-react";
import type { FieldArrayWithId, FieldErrors, UseFormRegister } from "react-hook-form";
import FormField, { getControlClass } from "@/components/register/FormField";
import {
  MAX_ADDITIONAL_MEMBERS,
  MAX_TOTAL_TEAM_SIZE,
  MIN_ADDITIONAL_MEMBERS,
  MIN_TOTAL_TEAM_SIZE,
} from "@/lib/schemas/registration";
import {
  YEAR_OF_STUDY_OPTIONS,
  type TeamRegistrationFormData,
} from "@/types/registration";

interface TeamMembersFormProps {
  fields: FieldArrayWithId<TeamRegistrationFormData, "members", "id">[];
  register: UseFormRegister<TeamRegistrationFormData>;
  errors: FieldErrors<TeamRegistrationFormData>["members"];
  leaderName: string;
  onAddMember: () => void;
  onRemoveMember: (index: number) => void;
}

export default function TeamMembersForm({
  fields,
  register,
  errors,
  leaderName,
  onAddMember,
  onRemoveMember,
}: TeamMembersFormProps) {
  const additionalCount = fields.length;
  const totalTeamSize = 1 + additionalCount;
  const isSizeValid =
    totalTeamSize >= MIN_TOTAL_TEAM_SIZE && totalTeamSize <= MAX_TOTAL_TEAM_SIZE;
  const canAdd = additionalCount < MAX_ADDITIONAL_MEMBERS;
  const canRemove = additionalCount > MIN_ADDITIONAL_MEMBERS;

  const arrayRootError =
    errors?.root?.message ??
    (typeof errors?.message === "string" ? errors.message : undefined);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-sky-400">
            Step 3 of 4
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
            Team Member Information
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Add between {MIN_ADDITIONAL_MEMBERS} and {MAX_ADDITIONAL_MEMBERS}{" "}
            additional members ({MIN_TOTAL_TEAM_SIZE}–{MAX_TOTAL_TEAM_SIZE}{" "}
            total including Team Leader).
          </p>
        </div>

        {/* Live Team Size Counter */}
        <div
          className={`inline-flex items-center gap-2.5 self-start rounded-lg border px-3.5 py-2 text-xs font-medium sm:self-auto ${
            isSizeValid
              ? "border-sky-500/35 bg-sky-500/10 text-sky-200"
              : "border-rose-500/40 bg-rose-500/10 text-rose-300"
          }`}
        >
          <Users className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>
            Current Team Size:{" "}
            <strong className="font-mono text-white">
              {totalTeamSize} / {MAX_TOTAL_TEAM_SIZE}
            </strong>{" "}
            members
          </span>
        </div>
      </div>

      {/* Leader summary pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#060913]/80 px-4 py-3 text-xs text-slate-300">
        <span>
          <strong className="text-white">Member 1 (Team Leader):</strong>{" "}
          {leaderName.trim() || "Entered in Step 2"}
        </span>
        <span className="font-mono text-[11px] text-emerald-300">
          Included in team size
        </span>
      </div>

      {arrayRootError && (
        <p
          role="alert"
          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300"
        >
          {arrayRootError}
        </p>
      )}

      {/* Additional Member Cards */}
      <div className="space-y-5">
        {fields.map((field, index) => {
          const memberErrors = errors?.[index];
          const memberNumber = index + 2;

          return (
            <fieldset
              key={field.id}
              className="rounded-xl border border-slate-800/90 bg-[#060913]/75 p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-800/70 pb-3">
                <legend className="font-display text-sm font-semibold text-white">
                  Member {memberNumber} (Additional Member {index + 1})
                </legend>
                <button
                  type="button"
                  onClick={() => onRemoveMember(index)}
                  disabled={!canRemove}
                  aria-label={`Remove Member ${memberNumber}`}
                  title={
                    canRemove
                      ? `Remove Member ${memberNumber}`
                      : `Minimum ${MIN_TOTAL_TEAM_SIZE} total members required`
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove Member</span>
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id={`member-${index}-fullName`}
                  label="Full Name"
                  error={memberErrors?.fullName?.message}
                >
                  <input
                    id={`member-${index}-fullName`}
                    type="text"
                    placeholder="Full name"
                    aria-invalid={Boolean(memberErrors?.fullName)}
                    aria-describedby={
                      memberErrors?.fullName
                        ? `member-${index}-fullName-error`
                        : undefined
                    }
                    className={getControlClass(Boolean(memberErrors?.fullName))}
                    {...register(`members.${index}.fullName`)}
                  />
                </FormField>

                <FormField
                  id={`member-${index}-registerNumber`}
                  label="College Register Number"
                  error={memberErrors?.registerNumber?.message}
                >
                  <input
                    id={`member-${index}-registerNumber`}
                    type="text"
                    placeholder="e.g., 722823104015"
                    aria-invalid={Boolean(memberErrors?.registerNumber)}
                    aria-describedby={
                      memberErrors?.registerNumber
                        ? `member-${index}-registerNumber-error`
                        : undefined
                    }
                    className={getControlClass(
                      Boolean(memberErrors?.registerNumber)
                    )}
                    {...register(`members.${index}.registerNumber`)}
                  />
                </FormField>

                <FormField
                  id={`member-${index}-department`}
                  label="Department"
                  error={memberErrors?.department?.message}
                >
                  <input
                    id={`member-${index}-department`}
                    type="text"
                    placeholder="e.g., IT / CSBS / ECE"
                    aria-invalid={Boolean(memberErrors?.department)}
                    aria-describedby={
                      memberErrors?.department
                        ? `member-${index}-department-error`
                        : undefined
                    }
                    className={getControlClass(Boolean(memberErrors?.department))}
                    {...register(`members.${index}.department`)}
                  />
                </FormField>

                <FormField
                  id={`member-${index}-yearOfStudy`}
                  label="Year of Study"
                  error={memberErrors?.yearOfStudy?.message}
                >
                  <select
                    id={`member-${index}-yearOfStudy`}
                    aria-invalid={Boolean(memberErrors?.yearOfStudy)}
                    aria-describedby={
                      memberErrors?.yearOfStudy
                        ? `member-${index}-yearOfStudy-error`
                        : undefined
                    }
                    className={getControlClass(
                      Boolean(memberErrors?.yearOfStudy)
                    )}
                    {...register(`members.${index}.yearOfStudy`)}
                  >
                    <option value="">Select year...</option>
                    {YEAR_OF_STUDY_OPTIONS.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </FormField>

                <div className="sm:col-span-2">
                  <FormField
                    id={`member-${index}-email`}
                    label="Email Address"
                    error={memberErrors?.email?.message}
                  >
                    <input
                      id={`member-${index}-email`}
                      type="email"
                      placeholder="member@college.edu"
                      aria-invalid={Boolean(memberErrors?.email)}
                      aria-describedby={
                        memberErrors?.email
                          ? `member-${index}-email-error`
                          : undefined
                      }
                      className={getControlClass(Boolean(memberErrors?.email))}
                      {...register(`members.${index}.email`)}
                    />
                  </FormField>
                </div>
              </div>
            </fieldset>
          );
        })}
      </div>

      {/* Add Member Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-700/80 bg-[#060913]/50 p-4">
        <p className="text-xs text-slate-400">
          {canAdd
            ? `You can add up to ${MAX_ADDITIONAL_MEMBERS - additionalCount} more team member${
                MAX_ADDITIONAL_MEMBERS - additionalCount === 1 ? "" : "s"
              } (max ${MAX_TOTAL_TEAM_SIZE} total).`
            : `Maximum team size of ${MAX_TOTAL_TEAM_SIZE} members reached.`}
        </p>
        <button
          type="button"
          onClick={onAddMember}
          disabled={!canAdd}
          className="inline-flex items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-sky-300 transition-colors hover:border-sky-400 hover:bg-sky-500/20 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-900 disabled:text-slate-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Member</span>
        </button>
      </div>
    </div>
  );
}

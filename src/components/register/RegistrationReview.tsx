import { Pencil } from "lucide-react";
import type { UseFormRegister } from "react-hook-form";
import type {
  RegistrationStep,
  TeamRegistrationFormData,
} from "@/types/registration";

interface RegistrationReviewProps {
  data: TeamRegistrationFormData;
  register: UseFormRegister<TeamRegistrationFormData>;
  confirmationError?: string;
  onEditStep: (step: RegistrationStep) => void;
  duplicateSummaryError?: string | null;
}

interface ReviewSectionCardProps {
  title: string;
  editStep: RegistrationStep;
  onEdit: (step: RegistrationStep) => void;
  children: React.ReactNode;
}

function ReviewSectionCard({
  title,
  editStep,
  onEdit,
  children,
}: ReviewSectionCardProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-canvas-soft p-5">
      <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
        <h3 className="font-display text-base font-semibold text-ink">
          {title}
        </h3>
        <button
          type="button"
          onClick={() => onEdit(editStep)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-royal transition-colors hover:border-royal hover:bg-royal-soft"
        >
          <Pencil className="h-3 w-3" aria-hidden="true" />
          <span>Edit</span>
        </button>
      </div>
      {children}
    </section>
  );
}

export default function RegistrationReview({
  data,
  register,
  confirmationError,
  onEditStep,
  duplicateSummaryError,
}: RegistrationReviewProps) {
  const totalTeamSize = 1 + data.members.length;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-crimson">
          Step 4 of 4
        </p>
        <h2 className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">
          Review and Confirmation
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Verify all team, leader, and member details carefully before
          submitting.
        </p>
      </div>

      {duplicateSummaryError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {duplicateSummaryError}
        </div>
      )}

      {/* Team Information */}
      <ReviewSectionCard
        title="Team & Project Information"
        editStep={1}
        onEdit={onEditStep}
      >
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Team Name
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {data.teamInfo.teamName}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Project Domain
            </dt>
            <dd className="mt-1 font-semibold text-royal">
              {data.teamInfo.projectDomain}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Project Title
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {data.teamInfo.projectTitle}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Problem Statement
            </dt>
            <dd className="mt-1 whitespace-pre-line text-ink-body">
              {data.teamInfo.problemStatement}
            </dd>
          </div>
        </dl>
      </ReviewSectionCard>

      {/* Team Leader */}
      <ReviewSectionCard
        title="Team Leader Information (Member 1)"
        editStep={2}
        onEdit={onEditStep}
      >
        <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Full Name
            </dt>
            <dd className="mt-1 font-semibold text-ink">
              {data.leader.fullName}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Register Number
            </dt>
            <dd className="mt-1 font-mono text-ink">
              {data.leader.registerNumber}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              College Name
            </dt>
            <dd className="mt-1 text-ink-body">{data.leader.collegeName}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Department &amp; Year
            </dt>
            <dd className="mt-1 text-ink-body">
              {data.leader.department} • {data.leader.yearOfStudy}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Email Address
            </dt>
            <dd className="mt-1 break-all text-ink-body">
              {data.leader.email}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Mobile Number
            </dt>
            <dd className="mt-1 font-mono text-ink-body">
              {data.leader.mobileNumber}
            </dd>
          </div>
        </dl>
      </ReviewSectionCard>

      {/* Additional Members */}
      <ReviewSectionCard
        title={`Team Members (${totalTeamSize} Total Members)`}
        editStep={3}
        onEdit={onEditStep}
      >
        <div className="space-y-3">
          {data.members.map((member, idx) => (
            <div
              key={`${idx}-${member.registerNumber}`}
              className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3.5 text-sm sm:grid-cols-2 lg:grid-cols-4"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Member {idx + 2}
                </p>
                <p className="mt-0.5 font-semibold text-ink">
                  {member.fullName}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Register No.
                </p>
                <p className="mt-0.5 font-mono text-ink-body">
                  {member.registerNumber}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Department &amp; Year
                </p>
                <p className="mt-0.5 text-ink-body">
                  {member.department} • {member.yearOfStudy}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Email
                </p>
                <p className="mt-0.5 break-all text-ink-body">
                  {member.email}
                </p>
              </div>
            </div>
          ))}
        </div>
      </ReviewSectionCard>

      {/* Mandatory Declaration Checkbox */}
      <div className="rounded-xl border border-slate-200 bg-canvas-soft p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            id="confirmationAccepted"
            type="checkbox"
            aria-invalid={Boolean(confirmationError)}
            aria-describedby={
              confirmationError ? "confirmationAccepted-error" : undefined
            }
            className="mt-1 h-4 w-4 rounded border-slate-300 bg-white text-royal focus:ring-2 focus:ring-royal"
            {...register("confirmationAccepted")}
          />
          <span className="text-sm leading-relaxed text-ink">
            I confirm that all the information provided is accurate and that
            every team member agrees to participate in Cloudathon 2027.
          </span>
        </label>
        {confirmationError && (
          <p
            id="confirmationAccepted-error"
            role="alert"
            className="mt-2 pl-7 text-xs font-medium text-rose-600"
          >
            {confirmationError}
          </p>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Ticket,
} from "lucide-react";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { EVENT_TICKETS_URL, EVENT_WHATSAPP_URL } from "@/data/event";
import { useFieldArray, useForm } from "react-hook-form";
import FormProgress from "@/components/register/FormProgress";
import RegistrationReview from "@/components/register/RegistrationReview";
import TeamInformationForm from "@/components/register/TeamInformationForm";
import TeamLeaderForm from "@/components/register/TeamLeaderForm";
import TeamMembersForm from "@/components/register/TeamMembersForm";
import {
  MAX_ADDITIONAL_MEMBERS,
  MIN_ADDITIONAL_MEMBERS,
  createEmptyMember,
  findTeamDuplicateIssues,
  teamRegistrationSchema,
} from "@/lib/schemas/registration";
import type {
  RegistrationApiSuccess,
  RegistrationStep,
  TeamRegistrationFormData,
} from "@/types/registration";

interface ConfirmedRegistrationState {
  registrationId: string;
  registeredAt: string;
  status: string;
  teamSize: number;
  formData: TeamRegistrationFormData;
}

function createDefaultFormValues(): TeamRegistrationFormData {
  return {
    teamInfo: {
      teamName: "",
      projectTitle: "",
      problemStatement: "",
      projectDomain: "",
    },
    leader: {
      fullName: "",
      collegeName: "",
      department: "",
      yearOfStudy: "",
      registerNumber: "",
      email: "",
      mobileNumber: "",
    },
    members: [
      createEmptyMember(),
      createEmptyMember(),
      createEmptyMember(),
      createEmptyMember(),
    ],
    confirmationAccepted: false,
  };
}

export default function TeamRegistrationWizard() {
  const [currentStep, setCurrentStep] = useState<RegistrationStep>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<RegistrationStep>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [confirmedRegistration, setConfirmedRegistration] =
    useState<ConfirmedRegistrationState | null>(null);

  const {
    register,
    control,
    trigger,
    getValues,
    setError,
    clearErrors,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<TeamRegistrationFormData>({
    resolver: zodResolver(teamRegistrationSchema),
    defaultValues: createDefaultFormValues(),
    mode: "onTouched",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "members",
  });

  const leaderFullName = watch("leader.fullName");
  const currentValues = watch();

  function goToStep(step: RegistrationStep) {
    setSubmissionError(null);
    setCurrentStep(step);
    setMaxVisitedStep((prev) => (step > prev ? step : prev));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function validateStep3Duplicates(): boolean {
    const { leader, members } = getValues();
    members.forEach((_, idx) => {
      clearErrors(`members.${idx}.registerNumber`);
      clearErrors(`members.${idx}.email`);
    });

    const duplicates = findTeamDuplicateIssues(
      leader.registerNumber,
      leader.email,
      members
    );

    if (duplicates.length > 0) {
      duplicates.forEach((issue) => {
        setError(`members.${issue.memberIndex}.${issue.field}`, {
          type: "manual",
          message: issue.message,
        });
      });
      return false;
    }

    return true;
  }

  async function handleNextStep() {
    if (currentStep === 1) {
      const valid = await trigger("teamInfo");
      if (valid) goToStep(2);
      return;
    }

    if (currentStep === 2) {
      const valid = await trigger("leader");
      if (valid) goToStep(3);
      return;
    }

    if (currentStep === 3) {
      const fieldsValid = await trigger("members");
      const uniqueValid = validateStep3Duplicates();
      if (fieldsValid && uniqueValid) {
        goToStep(4);
      }
    }
  }

  function handlePreviousStep() {
    if (currentStep === 2) goToStep(1);
    if (currentStep === 3) goToStep(2);
    if (currentStep === 4) goToStep(3);
  }

  function handleAddMember() {
    if (fields.length >= MAX_ADDITIONAL_MEMBERS) return;
    append(createEmptyMember());
  }

  function handleRemoveMember(index: number) {
    if (fields.length <= MIN_ADDITIONAL_MEMBERS) return;
    remove(index);
  }

  async function onValidSubmit(data: TeamRegistrationFormData) {
    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const body = (await response.json().catch(() => null)) as
        | (RegistrationApiSuccess & { error?: string })
        | { error?: string }
        | null;

      if (!response.ok || !body || !("registrationId" in body)) {
        setSubmissionError(
          body?.error ||
            "Unable to complete team registration right now. Please try again."
        );
        return;
      }

      setConfirmedRegistration({
        registrationId: body.registrationId,
        registeredAt: body.registeredAt,
        status: body.status,
        teamSize: body.teamSize,
        formData: data,
      });

      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setSubmissionError(
        "Network error while submitting registration. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleResetForm() {
    reset(createDefaultFormValues());
    setConfirmedRegistration(null);
    setSubmissionError(null);
    setCurrentStep(1);
    setMaxVisitedStep(1);
  }

  const reviewDuplicates =
    currentStep === 4
      ? findTeamDuplicateIssues(
          currentValues.leader.registerNumber,
          currentValues.leader.email,
          currentValues.members
        )
      : [];

  const duplicateSummaryError =
    reviewDuplicates.length > 0
      ? "Duplicate register number or email detected across team members. Please edit Step 2 or Step 3 so every member has a unique register number and email."
      : null;

  if (confirmedRegistration) {
    const formattedTime = new Date(
      confirmedRegistration.registeredAt
    ).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Status: {confirmedRegistration.status}</span>
        </div>

        <div className="mt-5 flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              Team Registered Successfully
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-body">
              Your team registration for Cloudathon 2027 has been recorded. Keep
              your official Registration ID safe for presentation submission and
              on-campus check-in.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-royal">
            Official Registration ID
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-ink sm:text-3xl">
            {confirmedRegistration.registrationId}
          </p>
          <p className="mt-1 text-xs text-ink-body">
            Registered at {formattedTime}
          </p>
        </div>

        <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-canvas-soft p-5 text-sm sm:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Team Name
            </p>
            <p className="mt-1 font-semibold text-ink">
              {confirmedRegistration.formData.teamInfo.teamName}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Team Size
            </p>
            <p className="mt-1 font-mono font-semibold text-royal">
              {confirmedRegistration.teamSize} Members (1 Leader +{" "}
              {confirmedRegistration.formData.members.length} Members)
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Project Domain
            </p>
            <p className="mt-1 text-ink-body">
              {confirmedRegistration.formData.teamInfo.projectDomain}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Team Leader
            </p>
            <p className="mt-1 text-ink-body">
              {confirmedRegistration.formData.leader.fullName} (
              {confirmedRegistration.formData.leader.registerNumber})
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Project Title
            </p>
            <p className="mt-1 text-ink-body">
              {confirmedRegistration.formData.teamInfo.projectTitle}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50/70 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-crimson-dark">
              <Ticket className="h-4 w-4 text-crimson" aria-hidden="true" />
              <span>Individual Tickets Required for All Team Members</span>
            </div>
            <p className="text-xs leading-relaxed text-ink-body sm:text-sm">
              Get tickets for each team member individually on Ticket9 (all{" "}
              <strong className="text-ink">
                {confirmedRegistration.teamSize} members
              </strong>{" "}
              — Team Leader and every registered member).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
            <a
              href={EVENT_TICKETS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-crimson-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>Get Tickets</span>
            </a>
            <a
              href={EVENT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#16a34a] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803d] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Join WhatsApp Group</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/guidelines"
            className="inline-flex items-center gap-2 rounded-lg bg-royal px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-royal-hover"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>View Official Guidelines</span>
          </Link>
          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-royal hover:bg-royal-soft hover:text-royal"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Register Another Team</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <FormProgress
        currentStep={currentStep}
        maxVisitedStep={maxVisitedStep}
        onStepSelect={(step) => goToStep(step)}
      />

      <form
        onSubmit={handleSubmit(onValidSubmit)}
        noValidate
        className="rounded-2xl border border-glacier-mist/80 bg-white p-5 shadow-sm sm:p-6"
      >
        {currentStep === 1 && (
          <TeamInformationForm
            register={register}
            errors={errors.teamInfo}
          />
        )}

        {currentStep === 2 && (
          <TeamLeaderForm register={register} errors={errors.leader} />
        )}

        {currentStep === 3 && (
          <TeamMembersForm
            fields={fields}
            register={register}
            errors={errors.members}
            leaderName={leaderFullName}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        )}

        {currentStep === 4 && (
          <>
            <RegistrationReview
              data={currentValues}
              register={register}
              confirmationError={errors.confirmationAccepted?.message}
              duplicateSummaryError={duplicateSummaryError}
              onEditStep={(step) => goToStep(step)}
            />
            {submissionError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <span>{submissionError}</span>
              </div>
            )}
          </>
        )}

        {/* Step Navigation Footer */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePreviousStep}
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-slate-400 hover:bg-canvas-soft disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
            ) : (
              <Link
                href="/guidelines"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-canvas-soft px-4 py-2.5 text-xs font-medium text-ink-body transition-colors hover:border-slate-300 hover:text-ink sm:w-auto"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Read Guidelines First</span>
              </Link>
            )}
          </div>

          <div>
            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-royal px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-royal-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-royal sm:w-auto"
              >
                <span>
                  {currentStep === 3 ? "Review Registration" : "Continue"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting || Boolean(duplicateSummaryError)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-crimson px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-crimson-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-crimson disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Registering Team...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Register Team</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

import { z } from "zod";
import { PROJECT_DOMAINS } from "@/data/event";
import {
  YEAR_OF_STUDY_OPTIONS,
  type TeamMemberData,
} from "@/types/registration";

export const MIN_ADDITIONAL_MEMBERS = 4;
export const MAX_ADDITIONAL_MEMBERS = 5;
export const MIN_TOTAL_TEAM_SIZE = 5;
export const MAX_TOTAL_TEAM_SIZE = 6;

const ALLOWED_DOMAIN_TITLES = new Set(PROJECT_DOMAINS.map((d) => d.title));
const ALLOWED_YEARS = new Set<string>(YEAR_OF_STUDY_OPTIONS);

const trimmedRequired = (label: string, minLength = 2, maxLength = 120) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .min(minLength, `${label} must be at least ${minLength} characters.`)
    .max(maxLength, `${label} must be at most ${maxLength} characters.`);

const registerNumberSchema = z
  .string()
  .trim()
  .min(1, "College Register Number is required.")
  .min(4, "College Register Number must be at least 4 characters.")
  .max(30, "College Register Number must be at most 30 characters.")
  .regex(
    /^[A-Za-z0-9/-]+$/,
    "Register number may only contain letters, numbers, hyphens, or slashes."
  );

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email address is required.")
  .email("Enter a valid email address.");

const mobileNumberSchema = z
  .string()
  .trim()
  .min(1, "Mobile number is required.")
  .transform((val) => val.replace(/[\s-]/g, ""))
  .refine(
    (val) => /^(\+91)?[6-9]\d{9}$/.test(val),
    "Enter a valid 10-digit Indian mobile number (optional +91 prefix)."
  );

const yearOfStudySchema = z
  .string()
  .trim()
  .min(1, "Year of Study is required.")
  .refine((val) => ALLOWED_YEARS.has(val), "Select a valid Year of Study.");

export const teamInformationSchema = z.object({
  teamName: trimmedRequired("Team Name", 2, 80),
  projectTitle: trimmedRequired("Project Title", 4, 140),
  problemStatement: trimmedRequired("Problem Statement", 20, 1500),
  projectDomain: z
    .string()
    .trim()
    .min(1, "Project Domain is required.")
    .refine(
      (val) => ALLOWED_DOMAIN_TITLES.has(val),
      "Select one of the 12 official Cloudathon 2027 domains."
    ),
});

export const teamLeaderSchema = z.object({
  fullName: trimmedRequired("Full Name", 2, 80),
  collegeName: trimmedRequired("College Name", 3, 140),
  department: trimmedRequired("Department", 2, 80),
  yearOfStudy: yearOfStudySchema,
  registerNumber: registerNumberSchema,
  email: emailSchema,
  mobileNumber: mobileNumberSchema,
});

export const teamMemberSchema = z.object({
  fullName: trimmedRequired("Full Name", 2, 80),
  registerNumber: registerNumberSchema,
  department: trimmedRequired("Department", 2, 80),
  yearOfStudy: yearOfStudySchema,
  email: emailSchema,
});

export interface DuplicateFieldIssue {
  memberIndex: number;
  field: "registerNumber" | "email";
  message: string;
}

/**
 * Checks for duplicate register numbers and email addresses across the team leader
 * and all additional team members (case-insensitive).
 */
export function findTeamDuplicateIssues(
  leaderRegisterNumber: string,
  leaderEmail: string,
  members: Pick<TeamMemberData, "registerNumber" | "email">[]
): DuplicateFieldIssue[] {
  const issues: DuplicateFieldIssue[] = [];
  const seenRegisterNumbers = new Set<string>();
  const seenEmails = new Set<string>();

  const normLeaderReg = leaderRegisterNumber.trim().toUpperCase();
  if (normLeaderReg) {
    seenRegisterNumbers.add(normLeaderReg);
  }

  const normLeaderEmail = leaderEmail.trim().toLowerCase();
  if (normLeaderEmail) {
    seenEmails.add(normLeaderEmail);
  }

  members.forEach((member, index) => {
    const reg = member.registerNumber.trim().toUpperCase();
    if (reg) {
      if (seenRegisterNumbers.has(reg)) {
        issues.push({
          memberIndex: index,
          field: "registerNumber",
          message:
            "Duplicate register number: each team member must have a unique register number.",
        });
      } else {
        seenRegisterNumbers.add(reg);
      }
    }

    const email = member.email.trim().toLowerCase();
    if (email) {
      if (seenEmails.has(email)) {
        issues.push({
          memberIndex: index,
          field: "email",
          message:
            "Duplicate email address: each team member must have a unique email.",
        });
      } else {
        seenEmails.add(email);
      }
    }
  });

  return issues;
}

export const teamRegistrationSchema = z
  .object({
    teamInfo: teamInformationSchema,
    leader: teamLeaderSchema,
    members: z
      .array(teamMemberSchema)
      .min(
        MIN_ADDITIONAL_MEMBERS,
        `At least ${MIN_ADDITIONAL_MEMBERS} additional team members are required (minimum ${MIN_TOTAL_TEAM_SIZE} total including Team Leader).`
      )
      .max(
        MAX_ADDITIONAL_MEMBERS,
        `At most ${MAX_ADDITIONAL_MEMBERS} additional team members are allowed (maximum ${MAX_TOTAL_TEAM_SIZE} total including Team Leader).`
      ),
    confirmationAccepted: z.boolean().refine((val) => val === true, {
      message:
        "You must confirm that all information is accurate and all team members agree to participate.",
    }),
  })
  .superRefine((data, ctx) => {
    const duplicates = findTeamDuplicateIssues(
      data.leader.registerNumber,
      data.leader.email,
      data.members
    );

    duplicates.forEach((issue) => {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["members", issue.memberIndex, issue.field],
        message: issue.message,
      });
    });
  });

export function createEmptyMember(): TeamMemberData {
  return {
    fullName: "",
    registerNumber: "",
    department: "",
    yearOfStudy: "",
    email: "",
  };
}

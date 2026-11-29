import type { FormDefinition, FormKey } from "@/forms/types";
import { AREAS_OF_INTEREST, AVAILABILITY, CORPORATE_INTEREST } from "@/forms/schemas";

const opts = (list: string[]) => list.map((v) => ({ value: v, label: v }));
// TODO(org): consent wording must be reviewed by the organisation / legal counsel.
const CONSENT_LABEL =
  "I agree that Sahyog Vikas Foundation may use these details to respond to me, as described in the Privacy Policy.";
const consent = {
  name: "consent",
  label: CONSENT_LABEL,
  type: "checkbox",
  required: true,
  wide: true,
} as const;

export const formDefinitions: Record<FormKey, FormDefinition> = {
  VOLUNTEER: {
    key: "VOLUNTEER",
    title: "Volunteer with us",
    description: "Give your time and skills to our programmes in schools and villages.",
    submitLabel: "Register as a volunteer",
    successMessage: "Thank you for registering. Our volunteer team will contact you soon.",
    inboxEnv: "FORM_INBOX_VOLUNTEER",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name" },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel" },
      { name: "city", label: "City", type: "text", required: true, autoComplete: "address-level2" },
      {
        name: "areaOfInterest",
        label: "Area of interest",
        type: "select",
        required: true,
        options: opts(AREAS_OF_INTEREST),
      },
      {
        name: "availability",
        label: "Availability",
        type: "select",
        required: true,
        options: opts(AVAILABILITY),
      },
      {
        name: "message",
        label: "Anything else you would like to tell us? (optional)",
        type: "textarea",
        maxLength: 1000,
        wide: true,
      },
      consent,
    ],
  },
  INTERNSHIP: {
    key: "INTERNSHIP",
    title: "Apply for an internship",
    description: "Students can join our field and office teams for 1 to 6 months.",
    submitLabel: "Submit application",
    successMessage: "Thank you for applying. We will review your application and get back to you.",
    inboxEnv: "FORM_INBOX_INTERNSHIP",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name" },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel" },
      {
        name: "institution",
        label: "College or university",
        type: "text",
        required: true,
        autoComplete: "organization",
      },
      { name: "course", label: "Course", type: "text", required: true },
      {
        name: "areaOfInterest",
        label: "Area of interest",
        type: "select",
        required: true,
        options: opts(AREAS_OF_INTEREST),
      },
      {
        name: "duration",
        label: "Duration",
        type: "select",
        required: true,
        options: opts(["1 month", "2 months", "3 months", "6 months"]),
      },
      { name: "jobId", label: "Internship posting (optional)", type: "select", options: [] },
      {
        name: "resume",
        label: "Resume (PDF, max 5 MB)",
        type: "file",
        required: true,
        accept: "application/pdf",
        wide: true,
      },
      {
        name: "message",
        label: "Why do you want to intern with us? (optional)",
        type: "textarea",
        maxLength: 1500,
        wide: true,
      },
      consent,
    ],
  },
  CORPORATE: {
    key: "CORPORATE",
    title: "Corporate and CSR partnership",
    description:
      "Partner for intensive community engagement projects to achieve the highest social return on investment.",
    submitLabel: "Send enquiry",
    successMessage:
      "Thank you for your interest in partnering with us. Our partnerships team will be in touch.",
    inboxEnv: "FORM_INBOX_CORPORATE",
    fields: [
      { name: "company", label: "Company", type: "text", required: true, autoComplete: "organization" },
      { name: "contactPerson", label: "Contact person", type: "text", required: true, autoComplete: "name" },
      { name: "email", label: "Work email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel" },
      {
        name: "interestArea",
        label: "Interest area",
        type: "select",
        required: true,
        options: opts(CORPORATE_INTEREST),
        wide: true,
      },
      { name: "message", label: "Message", type: "textarea", required: true, maxLength: 2000, wide: true },
      consent,
    ],
  },
  SCHOOL: {
    key: "SCHOOL",
    title: "School partnership",
    description: "Bring our education and infrastructure programmes to your school.",
    submitLabel: "Send enquiry",
    successMessage: "Thank you. Our education team will contact your school soon.",
    inboxEnv: "FORM_INBOX_SCHOOL",
    fields: [
      {
        name: "schoolName",
        label: "School name",
        type: "text",
        required: true,
        autoComplete: "organization",
      },
      { name: "contactPerson", label: "Contact person", type: "text", required: true, autoComplete: "name" },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel" },
      { name: "city", label: "City or village", type: "text", required: true },
      { name: "studentCount", label: "Number of students", type: "number", required: true },
      {
        name: "programmeInterest",
        label: "Programme of interest",
        type: "select",
        required: true,
        options: opts(AREAS_OF_INTEREST),
        wide: true,
      },
      { name: "message", label: "Message (optional)", type: "textarea", maxLength: 1500, wide: true },
      consent,
    ],
  },
  CONTACT: {
    key: "CONTACT",
    title: "Send us a message",
    description: "We usually reply within two working days.",
    submitLabel: "Send message",
    successMessage: "Thank you for your message. We will reply soon.",
    inboxEnv: "FORM_INBOX_CONTACT",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name" },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone (optional)", type: "tel", autoComplete: "tel" },
      { name: "subject", label: "Subject", type: "text", required: true },
      { name: "message", label: "Message", type: "textarea", required: true, maxLength: 3000, wide: true },
      consent,
    ],
  },
  CAREERS: {
    key: "CAREERS",
    title: "Apply for a job",
    description: "Apply for an open role at Sahyog Vikas Foundation.",
    submitLabel: "Submit application",
    successMessage: "Thank you for applying. We will be in touch if your profile matches the role.",
    inboxEnv: "FORM_INBOX_CAREERS",
    fields: [
      { name: "jobId", label: "Role", type: "select", required: true, options: [], wide: true },
      { name: "name", label: "Full name", type: "text", required: true, autoComplete: "name" },
      { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel" },
      {
        name: "resume",
        label: "Resume (PDF, max 5 MB)",
        type: "file",
        required: true,
        accept: "application/pdf",
      },
      {
        name: "coverNote",
        label: "Cover note",
        type: "textarea",
        required: true,
        maxLength: 2000,
        wide: true,
      },
      consent,
    ],
  },
};

export const formLabels: Record<FormKey, string> = {
  VOLUNTEER: "Volunteer registration",
  INTERNSHIP: "Internship application",
  CORPORATE: "Corporate partnership",
  SCHOOL: "School partnership",
  CONTACT: "Contact enquiry",
  CAREERS: "Job application",
};

/** Team inbox for each form type, from environment variables (FR-087). */
export function inboxFor(key: FormKey, env: Record<string, string | undefined> = process.env): string | null {
  return env[formDefinitions[key].inboxEnv]?.trim() || null;
}

/** Notification subject: form type and submission ID only, never personal data (Prompt 4.2). */
export function notificationSubject(key: FormKey, submissionId: string): string {
  return `[Website] ${formLabels[key]} #${submissionId.slice(-8).toUpperCase()}`;
}

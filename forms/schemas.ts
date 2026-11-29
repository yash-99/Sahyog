/**
 * Zod schemas for every public form (FR-080 to FR-084, FR-085). Server-side validation is the source of truth.
 * Collect only what each form needs (BRD 10.6).
 */
import { z } from "zod";
import type { FormKey } from "@/forms/types";

/** Treats a missing field the same as an empty one, so required-field messages stay readable. */
const str = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === undefined || v === null ? "" : v), schema);

const PHONE = /^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$|^\+?[1-9][\d\s-]{7,16}$/;
const name = str(z.string().trim().min(2, "Enter your full name").max(100, "Name is too long"));
const email = str(
  z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address")
    .max(254)
    .email("Enter a valid email address, like name@example.com"),
);
const phone = str(
  z
    .string()
    .trim()
    .min(1, "Enter your phone number")
    .regex(PHONE, "Enter a valid phone number, like 98765 43210"),
);
const optionalPhone = str(
  z
    .union([z.literal(""), z.string().trim().regex(PHONE, "Enter a valid phone number, like 98765 43210")])
    .transform((v) => v || null),
);
const text = (label: string, max = 100) =>
  str(
    z
      .string()
      .trim()
      .min(1, `Enter ${label}`)
      .max(max, `${label[0].toUpperCase()}${label.slice(1)} is too long`),
  );
const message = (max = 2000, required = false) =>
  required
    ? str(z.string().trim().min(10, "Please write a short message (at least 10 characters)").max(max))
    : str(
        z
          .string()
          .trim()
          .max(max)
          .transform((v) => v || null),
      );
const optionalId = str(
  z
    .string()
    .trim()
    .max(40)
    .transform((v) => v || null),
);
const consent = z.literal("on", { error: "Please confirm you agree so we can respond to you" });

export const AREAS_OF_INTEREST = [
  "Education",
  "Health",
  "Water Conservation",
  "Waste Management",
  "Environment Conservation",
  "Infrastructure Development",
  "Community Development",
];
const area = z.enum(AREAS_OF_INTEREST as [string, ...string[]], { error: "Choose an area of interest" });

export const AVAILABILITY = ["Weekdays", "Weekends", "Flexible", "One-time event"];
export const CORPORATE_INTEREST = [
  "CSR project partnership",
  "Employee volunteering",
  "Donate materials or equipment",
  "Other",
];

export const formSchemas = {
  VOLUNTEER: z.object({
    name,
    email,
    phone,
    city: text("your city", 80),
    areaOfInterest: area,
    availability: z.enum(AVAILABILITY as [string, ...string[]], { error: "Choose your availability" }),
    message: message(1000),
    consent,
  }),
  INTERNSHIP: z.object({
    name,
    email,
    phone,
    institution: text("your college or university", 150),
    course: text("your course", 100),
    areaOfInterest: area,
    duration: z.enum(["1 month", "2 months", "3 months", "6 months"], { error: "Choose a duration" }),
    jobId: optionalId,
    message: message(1500),
    consent,
  }),
  CORPORATE: z.object({
    company: text("the company name", 150),
    contactPerson: name,
    email,
    phone,
    interestArea: z.enum(CORPORATE_INTEREST as [string, ...string[]], { error: "Choose an interest area" }),
    message: message(2000, true),
    consent,
  }),
  SCHOOL: z.object({
    schoolName: text("the school name", 150),
    contactPerson: name,
    email,
    phone,
    city: text("the city or village", 80),
    studentCount: z.coerce
      .number({ error: "Enter the number of students" })
      .int("Use a whole number")
      .min(1, "Enter the number of students")
      .max(100000, "That number looks too large"),
    programmeInterest: area,
    message: message(1500),
    consent,
  }),
  CONTACT: z.object({
    name,
    email,
    phone: optionalPhone,
    subject: text("a subject", 150),
    message: message(3000, true),
    consent,
  }),
  CAREERS: z.object({
    name,
    email,
    phone,
    jobId: str(z.string().trim().min(1, "Choose the role you are applying for").max(40)),
    coverNote: message(2000, true),
    consent,
  }),
} satisfies Record<FormKey, z.ZodType>;

/** Forms that accept a resume upload (PDF only, max 5 MB, stored privately). */
export const RESUME_FORMS: FormKey[] = ["INTERNSHIP", "CAREERS"];
export const RESUME_REQUIRED: FormKey[] = ["INTERNSHIP", "CAREERS"];

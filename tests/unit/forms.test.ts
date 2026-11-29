import { describe, expect, it } from "vitest";
import { formSchemas } from "@/forms/schemas";
import { inboxFor, notificationSubject } from "@/forms/definitions";
import { checkSpam, HONEYPOT_FIELD, issueFormToken, MIN_SUBMIT_MS, TOKEN_FIELD } from "@/forms/spam";
import type { FormKey } from "@/forms/types";

const base = { name: "Asha Patel", email: "asha@example.org", phone: "98765 43210", consent: "on" };
const valid: Record<FormKey, Record<string, unknown>> = {
  VOLUNTEER: {
    ...base,
    city: "Vadodara",
    areaOfInterest: "Education",
    availability: "Weekends",
    message: "",
  },
  INTERNSHIP: {
    ...base,
    institution: "MSU Baroda",
    course: "MSW",
    areaOfInterest: "Health",
    duration: "2 months",
    jobId: "",
    message: "",
  },
  CORPORATE: {
    company: "Acme Ltd",
    contactPerson: "Ravi Shah",
    email: "ravi@acme.example",
    phone: "+91 98765 43210",
    interestArea: "CSR project partnership",
    message: "We would like to discuss a CSR project.",
    consent: "on",
  },
  SCHOOL: {
    schoolName: "Primary School",
    contactPerson: "Head Teacher",
    email: "school@example.org",
    phone: "9876543210",
    city: "Halol",
    studentCount: "250",
    programmeInterest: "Education",
    message: "",
    consent: "on",
  },
  CONTACT: {
    name: "Asha",
    email: "asha@example.org",
    phone: "",
    subject: "Hello",
    message: "I would like to know more.",
    consent: "on",
  },
  CAREERS: { ...base, jobId: "job_123", coverNote: "I have five years of field experience." },
};

describe("form schemas (FR-080 to FR-085)", () => {
  for (const key of Object.keys(valid) as FormKey[]) {
    it(`${key}: accepts valid input`, () => {
      const r = formSchemas[key].safeParse(valid[key]);
      expect(r.success, JSON.stringify(r.error?.issues)).toBe(true);
    });
    it(`${key}: rejects missing consent and invalid email`, () => {
      const r = formSchemas[key].safeParse({ ...valid[key], consent: undefined, email: "not-an-email" });
      expect(r.success).toBe(false);
      const paths = r.error!.issues.map((i) => i.path[0]);
      expect(paths).toContain("consent");
      expect(paths).toContain("email");
    });
  }

  it("rejects missing required fields with readable messages", () => {
    const r = formSchemas.VOLUNTEER.safeParse({ consent: "on" });
    expect(r.success).toBe(false);
    const msgs = r.error!.issues.map((i) => i.message).join(" ");
    expect(msgs).toMatch(/full name/);
    expect(msgs).toMatch(/phone/);
  });

  it("validates Indian phone numbers and student counts", () => {
    expect(formSchemas.VOLUNTEER.safeParse({ ...valid.VOLUNTEER, phone: "12345" }).success).toBe(false);
    expect(formSchemas.SCHOOL.safeParse({ ...valid.SCHOOL, studentCount: "0" }).success).toBe(false);
    expect(formSchemas.SCHOOL.safeParse({ ...valid.SCHOOL, studentCount: "abc" }).success).toBe(false);
  });

  it("contact phone is optional", () => {
    expect(formSchemas.CONTACT.safeParse({ ...valid.CONTACT, phone: "" }).success).toBe(true);
  });
});

describe("spam protection (FR-088)", () => {
  const fd = (o: Record<string, string>) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(o)) f.set(k, v);
    return f;
  };
  const issued = Date.now() - 10_000;

  it("rejects a bot-filled honeypot", () => {
    expect(
      checkSpam(
        fd({ [HONEYPOT_FIELD]: "http://spam.example", [TOKEN_FIELD]: issueFormToken("CONTACT", issued) }),
        "CONTACT",
      ),
    ).toEqual({ ok: false, reason: "honeypot" });
  });
  it("rejects submissions faster than the minimum time", () => {
    const now = Date.now();
    const t = issueFormToken("CONTACT", now);
    expect(checkSpam(fd({ [TOKEN_FIELD]: t }), "CONTACT", now + MIN_SUBMIT_MS - 1)).toEqual({
      ok: false,
      reason: "too_fast",
    });
    expect(checkSpam(fd({ [TOKEN_FIELD]: t }), "CONTACT", now + MIN_SUBMIT_MS)).toEqual({ ok: true });
  });
  it("rejects missing, forged, or other-form tokens", () => {
    expect(checkSpam(fd({}), "CONTACT").ok).toBe(false);
    expect(checkSpam(fd({ [TOKEN_FIELD]: issueFormToken("VOLUNTEER", issued) }), "CONTACT").ok).toBe(false);
  });
});

describe("notification routing (FR-087, Prompt 4.2)", () => {
  const env = {
    FORM_INBOX_VOLUNTEER: "volunteer@org.test",
    FORM_INBOX_INTERNSHIP: "intern@org.test",
    FORM_INBOX_CORPORATE: "csr@org.test",
    FORM_INBOX_SCHOOL: "schools@org.test",
    FORM_INBOX_CONTACT: "contact@org.test",
    FORM_INBOX_CAREERS: "careers@org.test",
  };
  it("routes each form type to its own inbox", () => {
    expect(inboxFor("VOLUNTEER", env)).toBe("volunteer@org.test");
    expect(inboxFor("CORPORATE", env)).toBe("csr@org.test");
    expect(inboxFor("SCHOOL", env)).toBe("schools@org.test");
    expect(inboxFor("CONTACT", env)).toBe("contact@org.test");
    expect(inboxFor("CAREERS", { ...env, FORM_INBOX_CAREERS: "" })).toBeNull();
  });
  it("subject contains only the form type and submission ID", () => {
    const subject = notificationSubject("VOLUNTEER", "cmabcdefghijklmn12345678");
    expect(subject).toBe("[Website] Volunteer registration #12345678");
    expect(subject).not.toMatch(/@|asha|patel|\d{10}/i);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/db";
import { issueFormToken, TOKEN_FIELD, HONEYPOT_FIELD } from "@/forms/spam";
import { emptyDoc, resetTestDb } from "./helpers";

const sent: { to: string | string[]; subject: string; text: string }[] = [];
vi.mock("@/lib/email", () => ({
  sendMail: vi.fn(async (m: { to: string; subject: string; text: string }) => {
    sent.push(m);
    return true;
  }),
  escapeHtml: (s: string) => s,
}));
let ip = "203.0.113.1";
vi.mock("@/lib/request", async (orig) => ({
  ...(await orig<typeof import("@/lib/request")>()),
  getClientIp: async () => ip,
}));
vi.mock("@/lib/storage", () => ({
  buckets: { private: () => "private", public: () => "media" },
  newKey: (p: string) => `${p}/2026/11/00000000-0000-0000-0000-000000000000.pdf`,
  putObject: vi.fn(async () => undefined),
}));

const { submitForm } = await import("@/forms/actions");

function formData(o: Record<string, string | File>, form: string) {
  const f = new FormData();
  f.set(TOKEN_FIELD, issueFormToken(form, Date.now() - 10_000));
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
}
const volunteer = {
  name: "Asha Patel",
  email: "asha@example.org",
  phone: "9876543210",
  city: "Vadodara",
  areaOfInterest: "Education",
  availability: "Weekends",
  consent: "on",
};

describe("form submissions (Prompt 4.1, 4.2)", () => {
  beforeEach(async () => {
    await resetTestDb();
    sent.length = 0;
    ip = `203.0.113.${Math.floor(Math.random() * 250)}`;
    process.env.FORM_INBOX_VOLUNTEER = "volunteer@sahyog.test";
    process.env.FORM_INBOX_CONTACT = "contact@sahyog.test";
  });

  it("stores a valid submission with status NEW and notifies the right inbox without PII in the subject", async () => {
    const res = await submitForm("VOLUNTEER", {}, formData(volunteer, "VOLUNTEER"));
    expect(res, JSON.stringify(res)).toMatchObject({ ok: true });
    const rows = await db.formSubmission.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe("NEW");
    expect(rows[0].formType).toBe("VOLUNTEER");
    expect((rows[0].data as Record<string, unknown>).email).toBe("asha@example.org");
    expect(rows[0].ipHash).toMatch(/^[0-9a-f]{32}$/);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe("volunteer@sahyog.test");
    expect(sent[0].subject).not.toMatch(/Asha|asha@|9876543210/);
  });

  it("routes contact enquiries to the contact inbox", async () => {
    const res = await submitForm(
      "CONTACT",
      {},
      formData(
        {
          name: "Ravi Shah",
          email: "r@example.org",
          subject: "Hi",
          message: "Hello there, a question.",
          consent: "on",
        },
        "CONTACT",
      ),
    );
    expect(res, JSON.stringify(res)).toMatchObject({ ok: true });
    expect(sent[0].to).toBe("contact@sahyog.test");
  });

  it("the honeypot silently rejects bots (nothing stored, nothing sent)", async () => {
    const res = await submitForm(
      "VOLUNTEER",
      {},
      formData({ ...volunteer, [HONEYPOT_FIELD]: "spam" }, "VOLUNTEER"),
    );
    expect(res.ok).toBe(true);
    expect(await db.formSubmission.count()).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it("returns field errors for invalid input", async () => {
    const res = await submitForm("VOLUNTEER", {}, formData({ ...volunteer, email: "bad" }, "VOLUNTEER"));
    expect(res.ok).toBeUndefined();
    expect(res.errors?.email).toBeDefined();
    expect(await db.formSubmission.count()).toBe(0);
  });

  it("rate limits after 5 submissions per IP in 10 minutes", async () => {
    for (let i = 0; i < 5; i++)
      expect((await submitForm("VOLUNTEER", {}, formData(volunteer, "VOLUNTEER"))).ok).toBe(true);
    const res = await submitForm("VOLUNTEER", {}, formData(volunteer, "VOLUNTEER"));
    expect(res.ok).toBeUndefined();
    expect(res.message).toMatch(/several submissions/);
  });

  it("requires a PDF resume for internships and rejects other file types", async () => {
    const base = {
      name: "A B",
      email: "a@example.org",
      phone: "9876543210",
      institution: "MSU",
      course: "MSW",
      areaOfInterest: "Health",
      duration: "1 month",
      consent: "on",
    };
    const missing = await submitForm("INTERNSHIP", {}, formData(base, "INTERNSHIP"));
    expect(missing.errors?.resume).toMatch(/PDF/);
    const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "cv.pdf", {
      type: "application/pdf",
    });
    const wrong = await submitForm("INTERNSHIP", {}, formData({ ...base, resume: png }, "INTERNSHIP"));
    expect(wrong.errors?.resume).toMatch(/Only PDF/);
    const pdf = new File([new TextEncoder().encode("%PDF-1.4 test")], "My CV.pdf", {
      type: "application/pdf",
    });
    const ok = await submitForm("INTERNSHIP", {}, formData({ ...base, resume: pdf }, "INTERNSHIP"));
    expect(ok.ok).toBe(true);
    const row = await db.formSubmission.findFirst();
    expect(row?.attachmentKey).toMatch(/^resumes\//);
    expect(row?.attachmentName).toBe("My-CV.pdf");
  });

  it("refuses applications for closed job postings", async () => {
    const job = await db.jobPosting.create({
      data: {
        title: "Old",
        slug: "old",
        location: "X",
        type: "FULL_TIME",
        description: emptyDoc,
        status: "PUBLISHED",
        publishedAt: new Date(Date.now() - 9e8),
        closingDate: new Date(Date.now() - 1000),
      },
    });
    const pdf = new File([new TextEncoder().encode("%PDF-1.4 test")], "cv.pdf");
    const res = await submitForm(
      "CAREERS",
      {},
      formData(
        {
          name: "A B",
          email: "a@example.org",
          phone: "9876543210",
          jobId: job.id,
          coverNote: "I am very interested.",
          consent: "on",
          resume: pdf,
        },
        "CAREERS",
      ),
    );
    expect(res.errors?.jobId).toMatch(/no longer open/);
  });
});

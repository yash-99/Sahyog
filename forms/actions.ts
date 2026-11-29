"use server";

/**
 * Generic public form submission (Prompt 4.1, 4.2). CSRF: Server Actions require a same-origin POST.
 * Never logs personal data.
 */
import { db } from "@/lib/db";
import { formDefinitions, formLabels, inboxFor, notificationSubject } from "@/forms/definitions";
import { formSchemas, RESUME_FORMS, RESUME_REQUIRED } from "@/forms/schemas";
import { checkSpam } from "@/forms/spam";
import type { FormKey } from "@/forms/types";
import { getClientIp, hashIp } from "@/lib/request";
import { RULES, consume } from "@/lib/rate-limit";
import { buckets, newKey, putObject } from "@/lib/storage";
import { checkPdfUpload, safeFileName } from "@/lib/upload";
import { escapeHtml, sendMail } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";
import type { Prisma } from "@/lib/generated/prisma/client";

export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
}

const KEYS = Object.keys(formSchemas) as FormKey[];

/**
 * Virus scanning hook for uploaded attachments.
 * TODO(FR-081): connect a malware scanner (for example ClamAV) before Phase 2 launch. Until then files are stored
 * privately, never served publicly, and only downloadable by authorised staff via short-lived signed links.
 */
async function scanAttachment(_file: Buffer): Promise<"clean" | "infected" | "not_scanned"> {
  return "not_scanned";
}

export async function submitForm(key: FormKey, _prev: FormState, formData: FormData): Promise<FormState> {
  if (!KEYS.includes(key)) return { message: "Unknown form." };
  const definition = formDefinitions[key];
  const values = Object.fromEntries(
    definition.fields
      .filter((f) => f.type !== "file" && f.type !== "checkbox")
      .map((f) => [f.name, String(formData.get(f.name) ?? "")]),
  );

  const spam = checkSpam(formData, key);
  if (!spam.ok) {
    // Bots that fill the honeypot get a normal-looking response but nothing is stored or sent.
    if (spam.reason === "honeypot") return { ok: true, message: definition.successMessage };
    if (spam.reason === "too_fast")
      return { message: "That was quick! Please check your details and submit again.", values };
    return { message: "This form has expired. Please reload the page and try again.", values };
  }

  const ipHash = hashIp(await getClientIp());
  if ((await consume([`form:${key}:${ipHash}`], RULES.form)).limited) {
    return {
      message: "You have sent several submissions in a short time. Please try again in a few minutes.",
      values,
    };
  }

  const parsed = formSchemas[key].safeParse(Object.fromEntries(formData));
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
  }

  // Resume (PDF only, max 5 MB, private storage)
  let attachment: { key: string; name: string; size: number } | null = null;
  let resumeBuffer: Buffer | null = null;
  if (RESUME_FORMS.includes(key)) {
    const file = formData.get("resume");
    if (file instanceof File && file.size > 0) {
      resumeBuffer = Buffer.from(await file.arrayBuffer());
      const check = checkPdfUpload(resumeBuffer, file.size);
      if (!check.ok) errors.resume = check.error;
      else
        attachment = {
          key: newKey("resumes", "pdf"),
          name: safeFileName(file.name, "resume.pdf"),
          size: file.size,
        };
    } else if (RESUME_REQUIRED.includes(key)) {
      errors.resume = "Attach your resume as a PDF";
    }
  }

  // Job posting must be published and open
  let jobPostingId: string | null = null;
  const jobId = parsed.success ? ((parsed.data as { jobId?: string | null }).jobId ?? null) : null;
  if (jobId) {
    const now = new Date();
    const job = await db.jobPosting.findFirst({
      where: {
        id: jobId,
        status: { in: ["PUBLISHED", "SCHEDULED"] },
        publishedAt: { lte: now },
        OR: [{ closingDate: null }, { closingDate: { gte: now } }],
      },
      select: { id: true },
    });
    if (!job) errors.jobId = "This role is no longer open. Please choose another.";
    else jobPostingId = job.id;
  }

  if (!parsed.success || Object.keys(errors).length) {
    return { errors, message: "Please fix the errors below.", values };
  }

  if (attachment && resumeBuffer) {
    if ((await scanAttachment(resumeBuffer)) === "infected")
      return { errors: { resume: "This file could not be accepted." }, values };
    await putObject(buckets.private(), attachment.key, resumeBuffer, "application/pdf");
  }

  const { consent: _consent, jobId: _jobId, ...data } = parsed.data as Record<string, unknown>;
  const submission = await db.formSubmission.create({
    data: {
      formType: key,
      data: { ...data, consentAt: new Date().toISOString() } as Prisma.InputJsonValue,
      attachmentKey: attachment?.key ?? null,
      attachmentName: attachment?.name ?? null,
      attachmentSize: attachment?.size ?? null,
      jobPostingId,
      ipHash,
    },
  });

  const inbox = inboxFor(key);
  if (inbox) {
    const labelOf = (name: string) => definition.fields.find((f) => f.name === name)?.label ?? name;
    const lines = Object.entries(data)
      .filter(([, v]) => v !== null && v !== "")
      .map(([k, v]) => [labelOf(k), String(v)] as const);
    const adminUrl = `${siteConfig.url}/admin/submissions/${submission.id}`;
    await sendMail({
      to: inbox,
      subject: notificationSubject(key, submission.id),
      text: `${formLabels[key]} received.\n\n${lines.map(([k, v]) => `${k}: ${v}`).join("\n")}\n${attachment ? "\nA resume is attached in the admin panel.\n" : ""}\nView in admin: ${adminUrl}\n`,
      html: `<p><strong>${escapeHtml(formLabels[key])}</strong> received.</p><table>${lines
        .map(
          ([k, v]) =>
            `<tr><th align="left" style="padding-right:12px">${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`,
        )
        .join(
          "",
        )}</table>${attachment ? "<p>A resume is attached in the admin panel.</p>" : ""}<p><a href="${escapeHtml(adminUrl)}">View in admin panel</a></p>`,
    });
  }

  return { ok: true, message: definition.successMessage };
}

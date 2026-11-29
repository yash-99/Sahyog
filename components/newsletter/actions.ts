"use server";

import { z } from "zod";
import { subscribe } from "@/lib/newsletter";
import { checkSpam } from "@/forms/spam";
import { getClientIp, hashIp } from "@/lib/request";
import { RULES, consume } from "@/lib/rate-limit";
import { getSetting } from "@/lib/data/site";

export interface NewsletterState {
  ok?: boolean;
  message?: string;
  errors?: { email?: string; consent?: string };
}

const schema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address")
    .max(254)
    .email("Enter a valid email address"),
  consent: z.literal("on", { error: "Please tick the box to agree to receive emails" }),
});

const DONE = "Almost done! Check your inbox and click the link to confirm your subscription.";

/** Newsletter sign-up (FR-086). Same response whether or not the address is already subscribed. */
export async function subscribeAction(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const spam = checkSpam(formData, "NEWSLETTER");
  if (!spam.ok)
    return spam.reason === "honeypot"
      ? { ok: true, message: DONE }
      : { message: "Please try again in a moment." };
  if ((await consume([`newsletter:${hashIp(await getClientIp())}`], RULES.newsletter)).limited) {
    return { message: "Too many attempts. Please try again in a few minutes." };
  }
  const parsed = schema.safeParse({ email: formData.get("email"), consent: formData.get("consent") });
  if (!parsed.success) {
    const errors: NewsletterState["errors"] = {};
    for (const i of parsed.error.issues) (errors as Record<string, string>)[String(i.path[0])] ??= i.message;
    return { errors, message: "Please fix the errors below." };
  }
  const consent = await getSetting<{ text: string }>("newsletterConsent", {
    text: "I agree to receive email updates.",
  });
  await subscribe(parsed.data.email, consent.text);
  return { ok: true, message: DONE };
}

"use client";

import { useActionState, useId } from "react";
import { subscribeAction, type NewsletterState } from "@/components/newsletter/actions";
import { HONEYPOT_FIELD, TOKEN_FIELD } from "@/forms/constants";

/** Newsletter sign-up form used in the footer and on /newsletter (FR-086). */
export function NewsletterForm({
  token,
  consentText,
  variant = "light",
}: {
  token: string;
  consentText: string;
  variant?: "light" | "dark";
}) {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(subscribeAction, {});
  const id = useId();
  const dark = variant === "dark";
  if (state.ok) {
    return (
      <p role="status" className={`mt-4 text-sm ${dark ? "text-primary-50" : "text-primary-900"}`}>
        {state.message}
      </p>
    );
  }
  return (
    <form
      action={action}
      noValidate
      className="mt-4 space-y-3"
      aria-label={dark ? "Footer newsletter sign-up" : "Newsletter sign-up"}
    >
      <input type="hidden" name={TOKEN_FIELD} value={token} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {state.message && !state.errors && (
        <p role="alert" className={`text-sm font-medium ${dark ? "text-accent-300" : "text-red-700"}`}>
          {state.message}
        </p>
      )}
      <div>
        <label
          htmlFor={`${id}-email`}
          className={`block text-sm font-medium ${dark ? "text-primary-50" : "text-ink"}`}
        >
          Email address
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={state.errors?.email ? true : undefined}
          aria-describedby={state.errors?.email ? `${id}-email-error` : undefined}
          className="mt-1 block w-full rounded-lg border border-gray-400 bg-white px-3 py-2 text-ink"
        />
        {state.errors?.email && (
          <p
            id={`${id}-email-error`}
            className={`mt-1 text-sm font-medium ${dark ? "text-accent-300" : "text-red-700"}`}
          >
            {state.errors.email}
          </p>
        )}
      </div>
      <div className="flex items-start gap-2">
        <input
          id={`${id}-consent`}
          name="consent"
          type="checkbox"
          required
          aria-invalid={state.errors?.consent ? true : undefined}
          aria-describedby={state.errors?.consent ? `${id}-consent-error` : undefined}
          className="mt-0.5 h-6 w-6 shrink-0 accent-accent-400"
        />
        <label htmlFor={`${id}-consent`} className={`text-xs ${dark ? "text-primary-100" : "text-muted"}`}>
          {consentText}
        </label>
      </div>
      {state.errors?.consent && (
        <p
          id={`${id}-consent-error`}
          className={`text-sm font-medium ${dark ? "text-accent-300" : "text-red-700"}`}
        >
          {state.errors.consent}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-accent-400 px-5 py-2 text-sm font-semibold text-ink hover:bg-accent-300 disabled:opacity-60"
      >
        {pending ? "Subscribing…" : "Subscribe"}
      </button>
    </form>
  );
}

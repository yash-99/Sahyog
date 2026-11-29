"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/forms/actions";
import type { FormDefinition } from "@/forms/types";
import { HONEYPOT_FIELD, TOKEN_FIELD } from "@/forms/constants";

/**
 * Renders any form from its definition (Prompt 4.1). Accessible errors: each message is linked to its field with
 * aria-describedby and aria-invalid, and an error summary at the top links to each field (WCAG 3.3.1).
 */
export function FormRenderer({
  definition,
  action,
  token,
  dynamicOptions = {},
  defaults = {},
}: {
  definition: FormDefinition;
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  token: string;
  dynamicOptions?: Record<string, { value: string; label: string }[]>;
  defaults?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const errors = state.errors ?? {};
  const errorEntries = Object.entries(errors);

  useEffect(() => {
    if (state.ok) successRef.current?.focus();
    else if (state.message) summaryRef.current?.focus();
  }, [state]);

  if (state.ok) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-2xl bg-primary-50 p-6 text-primary-900 focus:outline-none"
      >
        <p className="text-lg font-semibold">Thank you!</p>
        <p className="mt-2">{state.message}</p>
        <p className="mt-4 text-sm">
          <Link href="/" className="font-medium underline">
            Back to the homepage
          </Link>
        </p>
      </div>
    );
  }

  const value = (name: string) => state.values?.[name] ?? defaults[name] ?? "";
  const inputCls = (name: string) =>
    `mt-1 block w-full rounded-lg border bg-white px-3 py-2.5 text-base ${errors[name] ? "border-red-700" : "border-gray-400"} focus:border-primary-700`;

  return (
    <form action={formAction} noValidate className="space-y-6">
      {state.message && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 focus:outline-none"
        >
          <p className="font-semibold">{state.message}</p>
          {errorEntries.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {errorEntries.map(([name, msg]) => (
                <li key={name}>
                  <a href={`#field-${name}`} className="underline">
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="text-sm text-muted">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>
      <input type="hidden" name={TOKEN_FIELD} value={token} />
      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
        <input
          id={HONEYPOT_FIELD}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {definition.fields.map((f) => {
          const id = `field-${f.name}`;
          const errId = `${id}-error`;
          const helpId = `${id}-help`;
          const describedBy =
            [f.help ? helpId : null, errors[f.name] ? errId : null].filter(Boolean).join(" ") || undefined;
          const common = {
            id,
            name: f.name,
            required: f.required,
            "aria-required": f.required || undefined,
            "aria-invalid": errors[f.name] ? true : undefined,
            "aria-describedby": describedBy,
          };
          const label = (
            <>
              {f.label}
              {f.required && (
                <span aria-hidden="true" className="text-red-700">
                  {" "}
                  *
                </span>
              )}
            </>
          );
          const err = errors[f.name] ? (
            <p id={errId} className="mt-1 text-sm font-medium text-red-700">
              <span className="sr-only">Error: </span>
              {errors[f.name]}
            </p>
          ) : null;
          const help = f.help ? (
            <p id={helpId} className="mt-1 text-xs text-muted">
              {f.help}
            </p>
          ) : null;
          const wrap = `${f.wide || f.type === "textarea" || f.type === "checkbox" ? "sm:col-span-2" : ""}`;

          if (f.type === "checkbox") {
            return (
              <div key={f.name} className={wrap}>
                <div className="flex items-start gap-3">
                  <input type="checkbox" {...common} className="mt-0.5 h-6 w-6 shrink-0 accent-primary-700" />
                  <label htmlFor={id} className="text-sm">
                    {label}{" "}
                    {f.name === "consent" && (
                      <Link
                        href="/privacy-policy"
                        className="font-medium text-primary-700 underline"
                        target="_blank"
                      >
                        Read the Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
                      </Link>
                    )}
                  </label>
                </div>
                {err}
              </div>
            );
          }
          if (f.type === "select") {
            const options = f.options?.length ? f.options : (dynamicOptions[f.name] ?? []);
            return (
              <div key={f.name} className={wrap}>
                <label htmlFor={id} className="block text-sm font-medium text-ink">
                  {label}
                </label>
                {help}
                <select {...common} defaultValue={value(f.name)} className={inputCls(f.name)}>
                  <option value="">{f.required ? "Choose…" : "None"}</option>
                  {options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                {err}
              </div>
            );
          }
          if (f.type === "textarea") {
            return (
              <div key={f.name} className={wrap}>
                <label htmlFor={id} className="block text-sm font-medium text-ink">
                  {label}
                </label>
                {help}
                <textarea
                  {...common}
                  rows={5}
                  maxLength={f.maxLength}
                  defaultValue={value(f.name)}
                  className={inputCls(f.name)}
                />
                {err}
              </div>
            );
          }
          if (f.type === "file") {
            return (
              <div key={f.name} className={wrap}>
                <label htmlFor={id} className="block text-sm font-medium text-ink">
                  {label}
                </label>
                {help}
                <input
                  type="file"
                  {...common}
                  accept={f.accept}
                  className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:font-semibold file:text-primary-800"
                />
                {err}
              </div>
            );
          }
          return (
            <div key={f.name} className={wrap}>
              <label htmlFor={id} className="block text-sm font-medium text-ink">
                {label}
              </label>
              {help}
              <input
                type={f.type}
                {...common}
                autoComplete={f.autoComplete}
                inputMode={f.type === "tel" ? "tel" : f.type === "number" ? "numeric" : undefined}
                defaultValue={value(f.name)}
                maxLength={f.maxLength ?? 254}
                className={inputCls(f.name)}
              />
              {err}
            </div>
          );
        })}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center rounded-full bg-primary-700 px-6 py-3 font-semibold text-white hover:bg-primary-800 disabled:opacity-60"
      >
        {pending ? "Sending…" : definition.submitLabel}
      </button>
    </form>
  );
}

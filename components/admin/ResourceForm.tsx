"use client";

import { useActionState, useState } from "react";
import type { FieldDef } from "@/admin/types";
import type { SaveState } from "@/admin/actions";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ImageField } from "@/components/admin/ImageField";
import type { PickedAsset } from "@/components/admin/MediaPicker";
import { slugify } from "@/lib/slug";

export type FormValues = Record<string, string | boolean | PickedAsset | null>;

interface Props {
  fields: FieldDef[];
  values: FormValues;
  relationOptions: Record<string, { value: string; label: string }[]>;
  action: (prev: SaveState, fd: FormData) => Promise<SaveState>;
  hasStatus: boolean;
  status: string | null;
  canPublish: boolean;
  isNew: boolean;
  previewUrl?: string | null;
  scheduledAt?: string | null;
}

const inputCls = (err?: string) =>
  `mt-1 block w-full rounded-lg border px-3 py-2 text-sm ${err ? "border-red-600" : "border-gray-300"} focus:border-primary-700`;

function Counter({ value, max }: { value: string; max: number }) {
  const over = value.length > max;
  return (
    <span className={`text-xs ${over ? "font-semibold text-red-700" : "text-muted"}`} aria-live="polite">
      {value.length} / {max}
    </span>
  );
}

/** Schema-driven create/edit form (Prompt 2.3). Fields render from the resource definition. */
export function ResourceForm({
  fields,
  values,
  relationOptions,
  action,
  hasStatus,
  status,
  canPublish,
  isNew,
  previewUrl,
  scheduledAt,
}: Props) {
  const [state, formAction, pending] = useActionState<SaveState, FormData>(action, {});
  const [text, setText] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields
        .filter((f) => ["text", "textarea", "slug"].includes(f.type))
        .map((f) => [f.name, String(values[f.name] ?? "")]),
    ),
  );
  const [slugTouched, setSlugTouched] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(fields.filter((f) => f.type === "slug").map((f) => [f.name, !isNew])),
  );
  const errors = state.errors ?? {};

  function onText(f: FieldDef, value: string) {
    setText((t) => {
      const next = { ...t, [f.name]: value };
      for (const s of fields.filter((x) => x.type === "slug" && x.slugFrom === f.name)) {
        if (!slugTouched[s.name]) next[s.name] = slugify(value);
      }
      return next;
    });
  }

  const sections: { key: FieldDef["section"]; title: string | null }[] = [
    { key: "main", title: null },
    { key: "settings", title: "Settings" },
    { key: "seo", title: "Search and sharing (SEO)" },
  ];

  function renderField(f: FieldDef) {
    const err = errors[f.name];
    const id = `f-${f.name}`;
    const errId = `${id}-error`;
    const helpId = `${id}-help`;
    const describedBy = [f.help ? helpId : null, err ? errId : null].filter(Boolean).join(" ") || undefined;
    const label = (
      <span className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink">
          {f.label}
          {f.required && <span className="text-red-700"> *</span>}
        </span>
        {f.maxLength && ["text", "textarea"].includes(f.type) && (
          <Counter value={text[f.name] ?? ""} max={f.maxLength} />
        )}
      </span>
    );
    const help = f.help ? (
      <p id={helpId} className="mt-1 text-xs text-muted">
        {f.help}
      </p>
    ) : null;
    const errEl = err ? (
      <p id={errId} className="mt-1 text-sm font-medium text-red-700">
        {err}
      </p>
    ) : null;
    const common = {
      id,
      name: f.name,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": describedBy,
    };

    switch (f.type) {
      case "image":
        return (
          <ImageField
            key={f.name}
            name={f.name}
            label={f.label}
            initial={(values[f.name] as PickedAsset) ?? null}
            error={err}
            required={f.required}
            help={f.help}
          />
        );
      case "richtext":
        return (
          <div key={f.name}>
            <span id={`${id}-label`}>{label}</span>
            {help}
            <div className="mt-1">
              <RichTextEditor
                name={f.name}
                label={f.label}
                initial={String(values[f.name] ?? "")}
                invalid={!!err}
                describedBy={describedBy}
              />
            </div>
            {errEl}
          </div>
        );
      case "boolean":
        return (
          <div key={f.name}>
            <label htmlFor={id} className="flex items-center gap-2">
              <input
                type="checkbox"
                {...common}
                defaultChecked={values[f.name] === true}
                className="h-4 w-4"
              />
              <span className="text-sm font-medium">{f.label}</span>
            </label>
            {help}
            {errEl}
          </div>
        );
      case "file":
        return (
          <div key={f.name}>
            <label htmlFor={id}>{label}</label>
            {help}
            {values[f.name] && (
              <p className="mt-1 flex items-center gap-3 text-sm">
                Current file: <strong>{String(values[f.name])}</strong>
                <label className="flex items-center gap-1 text-red-700">
                  <input type="checkbox" name={`${f.name}__remove`} /> Remove
                </label>
              </p>
            )}
            <input type="file" accept="application/pdf" {...common} className="mt-1 block text-sm" />
            {errEl}
          </div>
        );
      case "select":
      case "relation": {
        const options = f.type === "select" ? (f.options ?? []) : (relationOptions[f.name] ?? []);
        return (
          <div key={f.name}>
            <label htmlFor={id}>{label}</label>
            {help}
            <select {...common} defaultValue={String(values[f.name] ?? "")} className={inputCls(err)}>
              <option value="">{f.required ? "Choose…" : "None"}</option>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {errEl}
          </div>
        );
      }
      case "textarea":
        return (
          <div key={f.name}>
            <label htmlFor={id}>{label}</label>
            {help}
            <textarea
              {...common}
              rows={3}
              value={text[f.name]}
              onChange={(e) => onText(f, e.target.value)}
              className={inputCls(err)}
            />
            {errEl}
          </div>
        );
      case "text":
      case "slug":
        return (
          <div key={f.name}>
            <label htmlFor={id}>{label}</label>
            {help}
            <input
              {...common}
              type="text"
              value={text[f.name]}
              onChange={(e) => {
                if (f.type === "slug") {
                  setSlugTouched((s) => ({ ...s, [f.name]: true }));
                  setText((t) => ({ ...t, [f.name]: e.target.value }));
                } else onText(f, e.target.value);
              }}
              className={`${inputCls(err)} ${f.type === "slug" ? "font-mono" : ""}`}
            />
            {errEl}
          </div>
        );
      default: {
        const type =
          {
            url: "url",
            number: "number",
            date: "date",
            datetime: "datetime-local",
            color: "color",
            tags: "text",
          }[f.type] ?? "text";
        return (
          <div key={f.name}>
            <label htmlFor={id}>{label}</label>
            {help}
            <input
              {...common}
              type={type}
              defaultValue={String(values[f.name] ?? "")}
              min={f.type === "number" ? f.min : undefined}
              max={f.type === "number" ? f.max : undefined}
              className={`${inputCls(err)} ${f.type === "color" ? "h-10 w-24 p-1" : ""}`}
            />
            {errEl}
          </div>
        );
      }
    }
  }

  const isLive = status === "PUBLISHED";
  return (
    <form action={formAction} className="space-y-8" noValidate>
      {state.message && (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {state.message}
        </div>
      )}
      {sections.map((s) => {
        const list = fields.filter((f) => (f.section ?? "main") === s.key);
        if (!list.length) return null;
        return (
          <section key={s.key} className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
            {s.title && <h2 className="text-lg font-semibold text-primary-900">{s.title}</h2>}
            {list.map(renderField)}
          </section>
        );
      })}

      <section className="sticky bottom-0 z-10 space-y-4 rounded-xl bg-white p-4 shadow-lg ring-1 ring-gray-200">
        {hasStatus && canPublish && (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="scheduledAt" className="block text-xs font-medium text-muted">
                Schedule for (IST)
              </label>
              <input
                id="scheduledAt"
                name="scheduledAt"
                type="datetime-local"
                defaultValue={scheduledAt ?? ""}
                aria-invalid={errors.scheduledAt ? true : undefined}
                aria-describedby={errors.scheduledAt ? "scheduledAt-error" : undefined}
                className="mt-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
              />
              {errors.scheduledAt && (
                <p id="scheduledAt-error" className="mt-1 text-xs font-medium text-red-700">
                  {errors.scheduledAt}
                </p>
              )}
            </div>
            <button
              type="submit"
              name="intent"
              value="schedule"
              disabled={pending}
              className="rounded-full border border-sky-600 px-4 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-50"
            >
              Schedule
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {hasStatus ? (
            <>
              {!isLive && (
                <button
                  type="submit"
                  name="intent"
                  value="draft"
                  disabled={pending}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
                >
                  Save draft
                </button>
              )}
              {isLive && (
                <button
                  type="submit"
                  name="intent"
                  value="save"
                  disabled={pending}
                  className="rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800"
                >
                  Update
                </button>
              )}
              {canPublish && !isLive && (
                <button
                  type="submit"
                  name="intent"
                  value="publish"
                  disabled={pending}
                  className="rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800"
                >
                  Publish
                </button>
              )}
              {canPublish && (status === "PUBLISHED" || status === "SCHEDULED") && (
                <button
                  type="submit"
                  name="intent"
                  value="unpublish"
                  disabled={pending}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Unpublish
                </button>
              )}
            </>
          ) : (
            <button
              type="submit"
              name="intent"
              value="save"
              disabled={pending}
              className="rounded-full bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-800"
            >
              Save
            </button>
          )}
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener"
              className="rounded-full px-4 py-2 text-sm font-medium text-primary-700 hover:underline"
            >
              Preview<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {pending && <span className="text-sm text-muted">Saving…</span>}
        </div>
      </section>
    </form>
  );
}

/**
 * Builds a Zod schema from a resource's field definitions and parses submitted FormData (Prompt 2.3).
 * Pure functions: shared by server actions and unit tests.
 */
import { z } from "zod";
import type { FieldDef, ResourceDef } from "@/admin/types";
import { SLUG_PATTERN } from "@/lib/slug";
import { istEndOfDay, istLocalToDate, istStartOfDay } from "@/lib/scheduling";

const emptyToNull = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? null : typeof v === "string" ? v.trim() : v;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const LOCAL_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function fieldSchema(f: FieldDef): z.ZodType {
  const req = (s: z.ZodType) => (f.required ? s : s.nullable());
  const msgRequired = `${f.label} is required`;
  switch (f.type) {
    case "text":
    case "textarea": {
      let s = z.string({ error: msgRequired }).min(f.required ? 1 : 0, msgRequired);
      if (f.maxLength) s = s.max(f.maxLength, `${f.label} must be ${f.maxLength} characters or fewer`);
      return z.preprocess(emptyToNull, req(s));
    }
    case "slug":
      return z.preprocess(
        emptyToNull,
        req(
          z
            .string({ error: msgRequired })
            .max(80)
            .regex(SLUG_PATTERN, `${f.label} may only contain lowercase letters, numbers and hyphens`),
        ),
      );
    case "url":
      return z.preprocess(
        emptyToNull,
        req(
          z
            .string({ error: msgRequired })
            .max(500)
            .url(`${f.label} must be a valid URL`)
            .refine((u) => /^https?:\/\//i.test(u), `${f.label} must start with http:// or https://`),
        ),
      );
    case "color":
      return z.preprocess(
        emptyToNull,
        req(
          z
            .string({ error: msgRequired })
            .regex(/^#[0-9a-fA-F]{6}$/, `${f.label} must be a hex colour like #00703a`),
        ),
      );
    case "number": {
      let s = z.number({ error: `${f.label} must be a number` }).int(`${f.label} must be a whole number`);
      if (f.min !== undefined) s = s.min(f.min, `${f.label} must be at least ${f.min}`);
      if (f.max !== undefined) s = s.max(f.max, `${f.label} must be at most ${f.max}`);
      return z.preprocess((v) => {
        const e = emptyToNull(v);
        return e === null ? (f.required ? undefined : 0) : Number(e);
      }, s);
    }
    case "boolean":
      return z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
    case "date":
      return z.preprocess(
        emptyToNull,
        req(
          z
            .string({ error: msgRequired })
            .regex(YMD, `${f.label} must be a date`)
            .transform((s) => (f.dateBoundary === "end" ? istEndOfDay(s) : istStartOfDay(s))),
        ),
      );
    case "datetime":
      return z.preprocess(
        emptyToNull,
        req(
          z
            .string({ error: msgRequired })
            .regex(LOCAL_DT, `${f.label} must be a date and time`)
            .transform(istLocalToDate),
        ),
      );
    case "select": {
      const values = (f.options ?? []).map((o) => o.value) as [string, ...string[]];
      return z.preprocess(
        emptyToNull,
        req(z.enum(values, { error: `Choose a valid ${f.label.toLowerCase()}` })),
      );
    }
    case "relation":
    case "image":
      return z.preprocess(emptyToNull, req(z.string({ error: msgRequired }).min(1).max(40)));
    case "richtext":
      return z.preprocess(
        (v) => {
          if (typeof v !== "string" || v.trim() === "") return null;
          try {
            return JSON.parse(v);
          } catch {
            return "invalid";
          }
        },
        req(
          z
            .object(
              { type: z.literal("doc"), content: z.array(z.any()).optional() },
              { error: `${f.label} is not valid content` },
            )
            .passthrough()
            .refine((d) => !f.required || (d.content?.length ?? 0) > 0, msgRequired),
        ),
      );
    case "tags":
      return z.preprocess(
        (v) =>
          typeof v === "string"
            ? Array.from(
                new Set(
                  v
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
                ),
              )
            : [],
        z.array(z.string().max(40, "Each tag must be 40 characters or fewer")).max(10, "Use at most 10 tags"),
      );
    case "file":
      return z.any();
  }
}

export function buildSchema(resource: Pick<ResourceDef, "fields">) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of resource.fields) {
    if (f.type === "file") continue;
    shape[f.name] = fieldSchema(f);
  }
  return z.object(shape);
}

export type FieldErrors = Record<string, string>;

export function parseResourceForm(
  resource: Pick<ResourceDef, "fields">,
  formData: FormData,
): { ok: true; data: Record<string, unknown> } | { ok: false; errors: FieldErrors } {
  const raw: Record<string, unknown> = {};
  for (const f of resource.fields) {
    if (f.type === "file") continue;
    raw[f.name] = f.type === "boolean" ? (formData.get(f.name) ?? false) : (formData.get(f.name) ?? "");
  }
  const result = buildSchema(resource).safeParse(raw);
  if (result.success) return { ok: true, data: result.data as Record<string, unknown> };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "_form");
    errors[key] ??= issue.message;
  }
  return { ok: false, errors };
}

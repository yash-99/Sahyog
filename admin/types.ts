/**
 * Schema-driven CRUD definitions (Prompt 2.3). One ResourceDef per content type drives the admin list view,
 * the create/edit form, server-side validation, publishing rules and audit logging.
 * These objects are plain data so they can be passed to client components.
 */
import type { Resource } from "@/lib/rbac";

export type FieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "slug"
  | "url"
  | "number"
  | "boolean"
  | "date"
  | "datetime"
  | "select"
  | "relation"
  | "image"
  | "tags"
  | "color"
  | "file";

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  help?: string;
  placeholder?: string;
  /** For slug fields: the field the slug is generated from. */
  slugFrom?: string;
  /** For select fields. */
  options?: FieldOption[];
  /** For relation fields: Prisma model to load options from. */
  relation?: {
    model: string;
    labelField: string;
    where?: Record<string, unknown>;
    orderBy?: Record<string, "asc" | "desc">;
  };
  /** For date fields: which end of the IST day to store. */
  dateBoundary?: "start" | "end";
  /** For file fields: columns that receive the storage key, original file name and size. */
  fileColumns?: { key: string; name: string; size: string };
  /** Form section. */
  section?: "main" | "seo" | "settings";
}

export interface ListColumn {
  field: string;
  label: string;
  format?: "text" | "date" | "status" | "boolean" | "relation" | "number";
  relationLabel?: string;
}

export interface ResourceDef {
  key: string;
  model: string;
  label: string;
  labelPlural: string;
  group: "Content" | "Media & resources" | "About" | "Homepage" | "Site";
  rbac: Resource;
  titleField: string;
  hasStatus: boolean;
  /** Public URL pattern with :slug or :id, or null if the type has no page of its own. */
  publicPath?: string | null;
  /** Whether a signed preview link can be generated (needs a public template). */
  previewable?: boolean;
  fields: FieldDef[];
  columns: ListColumn[];
  searchFields: string[];
  orderBy: Record<string, "asc" | "desc">[];
  /** Relations to include when loading items for the list/edit views. */
  include?: Record<string, unknown>;
}

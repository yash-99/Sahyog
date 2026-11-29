/** Form engine types (Prompt 4.1). Each form = Zod schema + field config; the UI renders from the config. */
export type FormKey = "VOLUNTEER" | "INTERNSHIP" | "CORPORATE" | "SCHOOL" | "CONTACT" | "CAREERS";

export interface FormFieldConfig {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "textarea" | "select" | "number" | "checkbox" | "file";
  required?: boolean;
  options?: { value: string; label: string }[];
  autoComplete?: string;
  help?: string;
  maxLength?: number;
  accept?: string;
  /** Spans both columns on wide screens. */
  wide?: boolean;
}

export interface FormDefinition {
  key: FormKey;
  title: string;
  description: string;
  submitLabel: string;
  successMessage: string;
  fields: FormFieldConfig[];
  /** Name of the environment variable holding the team inbox (FR-087). */
  inboxEnv: string;
}

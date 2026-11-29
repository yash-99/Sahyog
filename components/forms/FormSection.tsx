import { FormRenderer } from "@/components/forms/FormRenderer";
import { formDefinitions } from "@/forms/definitions";
import { submitForm } from "@/forms/actions";
import { issueFormToken } from "@/forms/spam";
import type { FormKey } from "@/forms/types";

/** Server wrapper: issues the signed timestamp and binds the action for a given form. */
export function FormSection({
  form,
  dynamicOptions,
  defaults,
  heading = true,
}: {
  form: FormKey;
  dynamicOptions?: Record<string, { value: string; label: string }[]>;
  defaults?: Record<string, string>;
  heading?: boolean;
}) {
  const definition = formDefinitions[form];
  return (
    <section
      aria-labelledby={heading ? `${form}-title` : undefined}
      aria-label={heading ? undefined : definition.title}
      className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100 sm:p-8"
    >
      {heading && (
        <div className="mb-6">
          <h2 id={`${form}-title`} className="text-2xl font-bold text-primary-900">
            {definition.title}
          </h2>
          <p className="mt-1 text-muted">{definition.description}</p>
        </div>
      )}
      <FormRenderer
        definition={definition}
        action={submitForm.bind(null, form)}
        token={issueFormToken(form)}
        dynamicOptions={dynamicOptions}
        defaults={defaults}
      />
    </section>
  );
}

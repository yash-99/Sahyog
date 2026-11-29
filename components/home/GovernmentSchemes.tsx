import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import type { GovernmentScheme } from "@/lib/types/content";

/** Government schemes alignment (FR-011), shown as a simple list. */
export function GovernmentSchemes({ schemes }: { schemes: GovernmentScheme[] }) {
  if (schemes.length === 0) return null;
  return (
    <section aria-labelledby="schemes-heading" className="py-16">
      <Container>
        <SectionHeading
          id="schemes-heading"
          eyebrow="Working with government"
          title="Aligned with national schemes"
          description="Our initiatives complement these government programmes."
        />
        <ul className="grid gap-4 md:grid-cols-2">
          {schemes.map((s) => (
            <li key={s.id} className="flex gap-3 rounded-xl border border-gray-100 p-4">
              <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-primary-700" />
              <div>
                <p className="font-semibold text-primary-900">{s.name}</p>
                <p className="text-sm text-muted">{s.alignment}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

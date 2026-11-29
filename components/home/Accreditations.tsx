import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import type { Accreditation } from "@/lib/types/content";

/** Accreditations and awards (FR-008). */
export function Accreditations({ items }: { items: Accreditation[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="accreditations-heading" className="bg-blush-50 py-16">
      <Container>
        <SectionHeading
          id="accreditations-heading"
          eyebrow="Trust and transparency"
          title="Accreditations and recognition"
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <li key={a.id} className="flex gap-4 rounded-2xl bg-white p-6 shadow-sm">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                {a.logo ? (
                  <Image src={a.logo.src} alt={a.logo.alt} fill sizes="56px" className="object-contain p-1" />
                ) : (
                  <Icon name="check" className="h-7 w-7" />
                )}
              </div>
              <div>
                <h3 className="font-semibold text-primary-900">{a.title}</h3>
                <p className="mt-1 text-sm text-muted">{a.description}</p>
                {a.placeholder && (
                  <p className="mt-2 inline-block rounded bg-accent-100 px-2 py-0.5 text-xs font-medium text-accent-700">
                    Details pending confirmation
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

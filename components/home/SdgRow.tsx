import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { SdgGoal } from "@/lib/types/content";
import { readableTextOn } from "@/lib/color";

/** Sustainable Development Goals row (FR-010). Number tiles use official SDG colours; no official icons are copied. */
export function SdgRow({ goals }: { goals: SdgGoal[] }) {
  if (goals.length === 0) return null;
  return (
    <section aria-labelledby="sdg-heading" className="bg-gray-50 py-16">
      <Container>
        <SectionHeading
          id="sdg-heading"
          eyebrow="Global goals"
          title="Contributing to the Sustainable Development Goals"
        />
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
          {goals.map((g) => (
            <li key={g.number} className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm">
              <div
                role="img"
                aria-label={`SDG ${g.number}: ${g.title}`}
                className="flex aspect-square items-end p-3"
                style={{ backgroundColor: g.color, color: readableTextOn(g.color) }}
              >
                <span className="text-4xl font-black" aria-hidden="true">
                  {g.number}
                </span>
              </div>
              <div className="flex-1 p-3">
                <p className="text-sm font-semibold leading-snug text-ink">{g.title}</p>
                <p className="mt-1 text-xs text-muted">{g.relatedTo}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

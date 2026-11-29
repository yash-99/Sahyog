import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Partner } from "@/lib/types/content";

function PartnerLogo({ partner }: { partner: Partner }) {
  const img = (
    <span className="relative block h-20 w-36">
      <Image src={partner.logo.src} alt={partner.logo.alt} fill sizes="144px" className="object-contain" />
    </span>
  );
  return partner.url ? (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-lg p-2 hover:bg-gray-50"
    >
      {img}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <span className="block p-2">{img}</span>
  );
}

/**
 * Partner logo wall (FR-009): accessible grid on all screens, plus an optional auto-scrolling strip on
 * desktop. The strip is decorative (aria-hidden) and duplicates the grid, which stays the accessible source.
 */
export function PartnerWall({ partners, marquee = false }: { partners: Partner[]; marquee?: boolean }) {
  if (partners.length === 0) return null;
  return (
    <section aria-labelledby="partners-heading" className="py-16">
      <Container>
        <SectionHeading
          id="partners-heading"
          eyebrow="Together for impact"
          title="Our partners"
          description="Corporate and public-sector partners who support our community projects."
        />
        <ul
          className={`grid grid-cols-2 place-items-center gap-6 sm:grid-cols-3 lg:grid-cols-4 ${marquee ? "motion-safe:lg:sr-only" : ""}`}
        >
          {partners.map((p) => (
            <li key={p.id}>
              <PartnerLogo partner={p} />
            </li>
          ))}
        </ul>
        {marquee && (
          <div className="hidden overflow-hidden motion-safe:lg:block" aria-hidden="true">
            <div className="animate-marquee flex w-max gap-12">
              {[...partners, ...partners].map((p, i) => (
                <span key={`${p.id}-${i}`} className="relative block h-20 w-40">
                  <Image src={p.logo.src} alt="" fill sizes="160px" className="object-contain" />
                </span>
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

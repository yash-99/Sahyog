import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import type { Programme } from "@/lib/types/content";

/** Thrust area cards (FR-020). Each links to its programme page. */
export function ProgrammeCards({
  programmes,
  heading = "Our thrust areas",
  headingLevel = "h2",
}: {
  programmes: Pick<Programme, "slug" | "name" | "summary" | "heroImage">[];
  heading?: string;
  headingLevel?: "h2" | "none";
}) {
  return (
    <section
      aria-labelledby={headingLevel === "h2" ? "programmes-heading" : undefined}
      className="py-16 sm:py-20"
    >
      <Container>
        {headingLevel === "h2" && (
          <SectionHeading
            id="programmes-heading"
            eyebrow="Our work"
            title={heading}
            description="Seven connected areas of work that together improve the quality of life in rural communities."
          />
        )}
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {programmes.map((pr) => (
            <li key={pr.slug}>
              <Link
                href={`/our-work/${pr.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-primary-50">
                  <Image
                    src={pr.heroImage.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  {headingLevel === "h2" ? (
                    <h3 className="text-xl font-bold text-primary-900">{pr.name}</h3>
                  ) : (
                    <h2 className="text-xl font-bold text-primary-900">{pr.name}</h2>
                  )}
                  <p className="mt-2 flex-1 text-sm leading-6 text-muted">{pr.summary}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-700 group-hover:underline">
                    Learn more <span className="sr-only">about {pr.name}</span>
                    <Icon name="arrowRight" className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

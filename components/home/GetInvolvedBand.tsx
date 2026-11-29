import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";

export interface WayToHelp {
  id: string;
  title: string;
  description: string;
  href: string;
}

/** "Ways to partner with us" band. Source: docs/ShayogDetails.pdf, page 11. */
export function GetInvolvedBand({ ways }: { ways: WayToHelp[] }) {
  return (
    <section
      aria-labelledby="involve-heading"
      className="bg-gradient-to-br from-primary-800 to-primary-900 py-16 text-white"
    >
      <Container>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-300">Get involved</p>
          <h2 id="involve-heading" className="mt-2 text-3xl font-bold sm:text-4xl">
            Ways to partner with us
          </h2>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ways.map((w) => (
            <li key={w.id}>
              <Link
                href={w.href}
                className="group flex h-full flex-col rounded-2xl bg-white/10 p-6 ring-1 ring-white/20 transition hover:bg-white/15"
              >
                <h3 className="text-lg font-semibold">{w.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-primary-100">{w.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-300 group-hover:underline">
                  Find out more <span className="sr-only">: {w.title}</span>
                  <Icon name="arrowRight" className="h-4 w-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { searchSite } from "@/lib/data/search";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

/** Site search (FR-007). */
export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const raw = (await searchParams).q;
  const q = typeof raw === "string" ? raw.slice(0, 100) : "";
  const hits = await searchSite(q);
  return (
    <>
      <PageHero title="Search" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <Container className="max-w-3xl py-12">
        <form role="search" className="flex gap-2">
          <label htmlFor="q" className="sr-only">
            Search the website
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search programmes, stories, blog…"
            className="min-w-0 flex-1 rounded-full border border-gray-400 px-4 py-3 sm:px-5"
          />
          <button
            type="submit"
            className="shrink-0 rounded-full bg-primary-700 px-4 py-3 font-semibold text-white hover:bg-primary-800 sm:px-6"
          >
            Search
          </button>
        </form>
        <div aria-live="polite" className="mt-8">
          {q.length >= 2 && (
            <p className="text-sm text-muted">
              {hits.length} result{hits.length === 1 ? "" : "s"} for “{q}”
            </p>
          )}
          <ul className="mt-4 space-y-4">
            {hits.map((h) => (
              <li key={h.href} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent-700">{h.type}</p>
                <h2 className="mt-1 text-lg font-semibold text-primary-900">
                  <Link href={h.href} className="hover:underline">
                    {h.title}
                  </Link>
                </h2>
                {h.snippet && <p className="mt-1 text-sm text-muted">{h.snippet}</p>}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </>
  );
}

import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { ArticleCard } from "@/components/templates/ArticleCard";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { listStories } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Stories of Change",
  description: "Stories of change from communities we work with.",
  path: "/stories",
});

/** Stories of Change listing (FR-040): 12 per page, category filter, newest first. */
export default async function StoriesPage({ searchParams }: PageProps<"/stories">) {
  const sp = await searchParams;
  const data = await listStories({ page: sp.page, category: sp.category });
  const qs = (o: Record<string, string | number>) => {
    const q = new URLSearchParams(
      Object.entries(o)
        .filter(([, v]) => v !== "" && v !== 1)
        .map(([k, v]) => [k, String(v)]),
    );
    return `/stories${q.size ? `?${q}` : ""}`;
  };
  return (
    <>
      <PageHero
        title="Stories of Change"
        summary="Real change, told by the communities we work with."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Stories of Change" }]}
      />
      <Container className="py-12">
        <FilterChips
          label="Category"
          options={data.categories.map((c) => ({ value: c, label: c }))}
          active={data.category}
          href={(v) => qs({ category: v })}
        />
        {data.items.length === 0 ? (
          <p className="mt-10 text-muted">No stories found.</p>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((s) => (
              <li key={s.slug} className="relative">
                <ArticleCard
                  href={`/stories/${s.slug}`}
                  title={s.title}
                  excerpt={s.excerpt}
                  image={s.image}
                  date={s.publishedAt}
                  meta={s.category}
                />
              </li>
            ))}
          </ul>
        )}
        <Pagination
          page={data.page}
          pageCount={data.pageCount}
          href={(p) => qs({ category: data.category, page: p })}
        />
      </Container>
    </>
  );
}

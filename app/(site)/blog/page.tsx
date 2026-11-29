import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { ArticleCard } from "@/components/templates/ArticleCard";
import { FilterChips } from "@/components/ui/FilterChips";
import { Pagination } from "@/components/ui/Pagination";
import { listPosts } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Blog",
  description: "Insights and updates from Sahyog Vikas Foundation.",
  path: "/blog",
});

/** Blog listing (FR-041): pagination, categories, tags. */
export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const sp = await searchParams;
  const data = await listPosts({ page: sp.page, category: sp.category, tag: sp.tag });
  const qs = (o: Record<string, string | number>) => {
    const q = new URLSearchParams(
      Object.entries(o)
        .filter(([, v]) => v !== "" && v !== 1)
        .map(([k, v]) => [k, String(v)]),
    );
    return `/blog${q.size ? `?${q}` : ""}`;
  };
  return (
    <>
      <PageHero
        title="Blog"
        summary="Ideas, lessons and updates from the field."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
      />
      <Container className="space-y-4 py-12">
        <FilterChips
          label="Category"
          options={data.categories.map((c) => ({ value: c, label: c }))}
          active={data.category}
          href={(v) => qs({ category: v, tag: data.tag })}
        />
        <FilterChips
          label="Tag"
          options={data.tags.map((t) => ({ value: t.slug, label: `#${t.name}` }))}
          active={data.tag}
          href={(v) => qs({ category: data.category, tag: v })}
        />
        {data.items.length === 0 ? (
          <p className="pt-6 text-muted">No posts found.</p>
        ) : (
          <ul className="grid gap-6 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((b) => (
              <li key={b.slug} className="relative">
                <ArticleCard
                  href={`/blog/${b.slug}`}
                  title={b.title}
                  excerpt={b.excerpt}
                  image={b.image}
                  date={b.publishedAt}
                  meta={`${b.category} · ${b.readingTime} min read`}
                />
              </li>
            ))}
          </ul>
        )}
        <Pagination
          page={data.page}
          pageCount={data.pageCount}
          href={(p) => qs({ category: data.category, tag: data.tag, page: p })}
        />
      </Container>
    </>
  );
}

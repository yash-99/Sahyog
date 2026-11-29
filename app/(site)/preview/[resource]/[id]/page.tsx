import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getResource } from "@/admin/resources";
import { getAdminUser } from "@/lib/session";
import { can } from "@/lib/rbac";
import { verifyToken } from "@/lib/signing";
import { db } from "@/lib/db";
import { readingTimeMinutes } from "@/lib/richtext-builders";
import { Container } from "@/components/ui/Container";
import { StandardPage } from "@/components/templates/StandardPage";
import { ProgrammePage } from "@/components/templates/ProgrammePage";
import { CampaignPage } from "@/components/templates/CampaignPage";
import { ArticlePage } from "@/components/templates/ArticlePage";
import { getPageForPreview } from "@/lib/data/pages";
import { getProgrammeForPreview } from "@/lib/data/programmes";
import { getCampaignForPreview } from "@/lib/data/campaigns";
import { toImage } from "@/lib/data/mappers";
import type { RichText } from "@/lib/types/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/**
 * Draft preview (FR-105, Prompt 3.1). Requires BOTH a signed-in admin with read access AND a signed token
 * that expires 24 hours after it was issued. Never indexed.
 */
export default async function PreviewPage({ params, searchParams }: PageProps<"/preview/[resource]/[id]">) {
  const { resource: key, id } = await params;
  const token = (await searchParams).token;
  const resource = getResource(key);
  if (!resource?.previewable) notFound();
  const user = await getAdminUser();
  if (!user || !can(user, "read", resource.rbac)) notFound();
  const result = verifyToken<{ r: string; id: string }>(typeof token === "string" ? token : null, "preview");
  if (!result.ok || result.data.r !== key || result.data.id !== id) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-2xl font-bold text-primary-900">
          {result.ok || result.reason !== "expired"
            ? "Invalid preview link"
            : "This preview link has expired"}
        </h1>
        <p className="mt-3 text-muted">Open the item in the admin panel and use Preview to get a new link.</p>
      </Container>
    );
  }

  let content: React.ReactNode = null;
  if (key === "pages") {
    const p = await getPageForPreview(id);
    if (p)
      content = <StandardPage title={p.title} summary={p.summary} heroImage={p.heroImage} body={p.body} />;
  } else if (key === "programmes") {
    const p = await getProgrammeForPreview(id);
    if (p) content = <ProgrammePage programme={p} />;
  } else if (key === "campaigns") {
    const c = await getCampaignForPreview(id);
    if (c) content = <CampaignPage campaign={c} />;
  } else if (key === "stories") {
    const s = await db.story.findUnique({
      where: { id },
      include: { image: { select: { url: true, alt: true } } },
    });
    if (s)
      content = (
        <ArticlePage
          title={s.title}
          path={`/stories/${s.slug}`}
          section={{ label: "Stories of Change", href: "/stories" }}
          image={toImage(s.image)}
          author={s.author}
          publishedAt={s.publishedAt?.toISOString() ?? null}
          category={s.category}
          body={s.body as RichText}
          videoUrl={s.videoUrl}
        />
      );
  } else if (key === "blog") {
    const b = await db.blogPost.findUnique({
      where: { id },
      include: { coverImage: { select: { url: true, alt: true } }, tags: true },
    });
    if (b)
      content = (
        <ArticlePage
          title={b.title}
          path={`/blog/${b.slug}`}
          section={{ label: "Blog", href: "/blog" }}
          image={toImage(b.coverImage)}
          author={b.author}
          publishedAt={b.publishedAt?.toISOString() ?? null}
          category={b.category}
          readingTime={readingTimeMinutes(b.body as RichText)}
          tags={b.tags.map((t) => t.name)}
          body={b.body as RichText}
        />
      );
  }
  if (!content) notFound();
  return (
    <>
      <div role="status" className="bg-accent-400 px-4 py-2 text-center text-sm font-semibold text-ink">
        Preview: this is how the content will look when published. It is not visible to the public.
      </div>
      {content}
    </>
  );
}

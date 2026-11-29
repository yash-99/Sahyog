import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StandardPage } from "@/components/templates/StandardPage";
import { getPage } from "@/lib/data/pages";
import { buildMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";

/** Generic CMS pages (FR-054 Child Rights, Civic-Driven Change, FR-090/092 legal pages, and any new page). */
export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return {};
  return buildMetadata({
    title: page.seo.metaTitle ?? page.title,
    description: page.seo.metaDescription ?? page.summary,
    path: `/${slug}`,
    image: page.seo.ogImage ?? page.heroImage?.src,
  });
}

const LEGAL = new Set(["privacy-policy", "terms"]);

export default async function CmsPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();
  return (
    <StandardPage
      title={page.title}
      summary={page.summary}
      heroImage={page.heroImage}
      body={page.body}
      lastUpdated={LEGAL.has(slug) ? formatDate(page.updatedAt) : null}
    >
      {slug === "terms" && (
        <p className="mt-8 text-sm text-muted">
          © {new Date().getFullYear()} Sahyog Vikas Foundation. Unless stated otherwise, text, photographs and
          other content on this website belong to Sahyog Vikas Foundation and may not be reproduced without
          permission.
        </p>
      )}
    </StandardPage>
  );
}

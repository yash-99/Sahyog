import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/templates/ArticlePage";
import { JsonLd } from "@/components/ui/JsonLd";
import { getPost } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";
import { articleJsonLd } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = await getPost(slug);
  return b
    ? buildMetadata({
        title: b.metaTitle ?? b.title,
        description: b.metaDescription ?? b.excerpt,
        path: `/blog/${slug}`,
        image: b.ogImage?.url ?? b.image?.src,
        type: "article",
      })
    : {};
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const b = await getPost(slug);
  if (!b) notFound();
  const path = `/blog/${slug}`;
  return (
    <>
      <JsonLd
        data={articleJsonLd({
          title: b.title,
          path,
          image: b.image,
          publishedAt: b.publishedAt,
          updatedAt: b.updatedAt,
          author: b.author,
        })}
      />
      <ArticlePage
        title={b.title}
        path={path}
        section={{ label: "Blog", href: "/blog" }}
        image={b.image}
        author={b.author}
        publishedAt={b.publishedAt}
        category={b.category}
        readingTime={b.readingTime}
        tags={b.tags.map((t) => t.name)}
        body={b.body}
      />
    </>
  );
}

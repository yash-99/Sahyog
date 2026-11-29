import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "@/components/templates/ArticlePage";
import { JsonLd } from "@/components/ui/JsonLd";
import { getStory } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";
import { articleJsonLd } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = await getStory(slug);
  return s
    ? buildMetadata({
        title: s.metaTitle ?? s.title,
        description: s.metaDescription ?? s.excerpt,
        path: `/stories/${slug}`,
        image: s.ogImage?.url ?? s.image?.src,
        type: "article",
      })
    : {};
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const { slug } = await params;
  const s = await getStory(slug);
  if (!s) notFound();
  const path = `/stories/${slug}`;
  return (
    <>
      <JsonLd
        data={articleJsonLd({
          title: s.title,
          path,
          image: s.image,
          publishedAt: s.publishedAt,
          updatedAt: s.updatedAt,
          author: s.author,
        })}
      />
      <ArticlePage
        title={s.title}
        path={path}
        section={{ label: "Stories of Change", href: "/stories" }}
        image={s.image}
        author={s.author}
        publishedAt={s.publishedAt}
        category={s.category}
        body={s.body}
        videoUrl={s.videoUrl}
      />
    </>
  );
}

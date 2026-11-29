import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { VideoEmbed } from "@/components/ui/VideoEmbed";
import { formatDate } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import type { ImageRef, RichText } from "@/lib/types/content";

export interface ArticleProps {
  title: string;
  path: string;
  section: { label: string; href: string };
  image?: ImageRef | null;
  author?: string | null;
  publishedAt?: string | null;
  category?: string | null;
  readingTime?: number | null;
  tags?: string[];
  body: RichText;
  videoUrl?: string | null;
}

/** Shared template for Stories of Change and blog posts (FR-040, FR-041). Share links are plain links, no trackers. */
export function ArticlePage({
  title,
  path,
  section,
  image,
  author,
  publishedAt,
  category,
  readingTime,
  tags = [],
  body,
  videoUrl,
}: ArticleProps) {
  const url = encodeURIComponent(`${siteConfig.url}${path}`);
  const text = encodeURIComponent(title);
  const share = [
    { label: "WhatsApp", href: `https://wa.me/?text=${text}%20${url}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${url}&text=${text}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { label: "Email", href: `mailto:?subject=${text}&body=${url}` },
  ];
  return (
    <article>
      <div className="bg-primary-900 text-white">
        <Container className="py-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, section, { label: title }]} />
          <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-primary-100">
            {category && <span>{category}</span>}
            {publishedAt && <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>}
            {author && <span>By {author}</span>}
            {readingTime ? <span>{readingTime} min read</span> : null}
          </p>
        </Container>
      </div>
      <Container className="py-12">
        <div className="mx-auto max-w-3xl">
          {image && (
            <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-2xl bg-primary-50">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-cover"
                priority
              />
            </div>
          )}
          {videoUrl && <VideoEmbed url={videoUrl} title={title} className="mb-10" />}
          <RichTextContent content={body} />
          {tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
              {tags.map((t) => (
                <li key={t}>
                  <Link
                    href={`/blog?tag=${encodeURIComponent(t.toLowerCase())}`}
                    className="rounded-full bg-primary-50 px-3 py-1 text-sm text-primary-800 hover:bg-primary-100"
                  >
                    #{t}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10 border-t border-gray-100 pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Share</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {share.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50"
                  >
                    {s.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </article>
  );
}

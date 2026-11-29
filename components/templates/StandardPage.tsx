import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { PageHero } from "@/components/templates/PageHero";
import type { ImageRef, RichText } from "@/lib/types/content";

export interface StandardPageProps {
  title: string;
  summary?: string | null;
  heroImage?: ImageRef | null;
  body: RichText | null;
  sidebar?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
  /** Extra content after the body (e.g. listings). */
  children?: ReactNode;
  lastUpdated?: string | null;
}

/** StandardPage template (Prompt 1.3): title, hero image, rich body and optional sidebar. */
export function StandardPage({
  title,
  summary,
  heroImage,
  body,
  sidebar,
  breadcrumbs,
  children,
  lastUpdated,
}: StandardPageProps) {
  return (
    <article>
      <PageHero
        title={title}
        summary={summary}
        image={heroImage}
        breadcrumbs={breadcrumbs ?? [{ label: "Home", href: "/" }, { label: title }]}
      />
      <Container
        className={`py-12 sm:py-16 ${sidebar ? "grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]" : ""}`}
      >
        <div className={sidebar ? "" : "mx-auto max-w-3xl"}>
          <RichTextContent content={body} />
          {lastUpdated && <p className="mt-10 text-sm text-muted">Last updated: {lastUpdated}</p>}
          {children}
        </div>
        {sidebar && <aside className="space-y-6">{sidebar}</aside>}
      </Container>
    </article>
  );
}

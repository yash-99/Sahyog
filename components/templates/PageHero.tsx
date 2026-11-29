import Image from "next/image";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import type { ImageRef } from "@/lib/types/content";

/** Shared page header: title, optional summary and hero image, breadcrumbs. */
export function PageHero({
  title,
  summary,
  image,
  breadcrumbs,
  children,
}: {
  title: string;
  summary?: string | null;
  image?: ImageRef | null;
  breadcrumbs?: { label: string; href?: string }[];
  children?: ReactNode;
}) {
  return (
    <div className="bg-primary-900 text-white">
      <Container
        className={`grid items-center gap-8 py-12 ${image ? "md:grid-cols-2 md:py-16" : "md:py-14"}`}
      >
        <div>
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
          {summary && <p className="mt-4 max-w-2xl text-lg leading-8 text-primary-100">{summary}</p>}
          {children}
        </div>
        {image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl ring-4 ring-white/10">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        )}
      </Container>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { ImageRef } from "@/lib/types/content";

export function ArticleCard({
  href,
  title,
  excerpt,
  image,
  date,
  meta,
}: {
  href: string;
  title: string;
  excerpt: string;
  image: ImageRef | null;
  date: string;
  meta?: string;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="relative aspect-[16/10] bg-primary-50">
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <Image
            src="/images/org/brand/logo.png"
            alt=""
            fill
            sizes="200px"
            className="object-contain p-10 opacity-60"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-accent-700">
          {meta && <>{meta} · </>}
          <time dateTime={date}>{formatDate(date)}</time>
        </p>
        <h2 className="mt-2 text-lg font-bold text-primary-900">
          <Link href={href} className="hover:underline">
            {title}
          </Link>
        </h2>
        <p className="mt-2 flex-1 text-sm leading-6 text-muted">{excerpt}</p>
      </div>
    </article>
  );
}

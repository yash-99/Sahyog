import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

const SITE_NAME = "Sahyog Vikas Foundation";

/** Builds page metadata with canonical URL and Open Graph tags (FR-109, BRD 10.4). */
export function buildMetadata({
  title,
  description,
  path,
  image,
  noIndex = false,
  type = "website",
}: {
  title: string;
  description?: string | null;
  path: string;
  image?: string | null;
  noIndex?: boolean;
  type?: "website" | "article";
}): Metadata {
  const url = `${siteConfig.url}${path === "/" ? "" : path}`;
  const desc = description ?? undefined;
  return {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: desc,
      url,
      siteName: SITE_NAME,
      type,
      locale: "en_IN",
      images: image ? [{ url: image.startsWith("http") ? image : `${siteConfig.url}${image}` }] : undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description: desc },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}

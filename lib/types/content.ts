/**
 * Shared content types for the public site (BRD section 8).
 * Phase 1 data lives in `content/*.ts`; from Phase 2 the same shapes are loaded from PostgreSQL.
 */
import type { JSONContent } from "@tiptap/core";

export type ContentStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";

export interface ImageRef {
  src: string;
  alt: string;
}

export interface LinkRef {
  label: string;
  href: string;
  external?: boolean;
}

/** Rich text is stored as TipTap JSON and rendered to sanitised HTML (FR-103). */
export type RichText = JSONContent;

export interface Seo {
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImage?: string | null;
}

export interface Statistic {
  key: string;
  label: string;
  value: number;
  /** Suffix shown after the number, e.g. "+" for "100+". */
  suffix?: string | null;
  unit?: string | null;
  updatedAt: string;
}

export interface SubProgramme {
  slug: string;
  name: string;
  summary: string;
  image?: ImageRef | null;
}

export interface Programme {
  slug: string;
  name: string;
  summary: string;
  heroImage: ImageRef;
  body: RichText;
  stats: Statistic[];
  subProgrammes: SubProgramme[];
  seo?: Seo;
}

export interface Campaign {
  slug: string;
  title: string;
  description: string;
  story: RichText;
  image?: ImageRef | null;
  videoUrl?: string | null;
  startDate: string;
  endDate: string;
  featured: boolean;
  programme?: { slug: string; name: string } | null;
  seo?: Seo;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: NavItem[];
}

export interface HeroSlide {
  id: string;
  image: ImageRef;
  headline: string;
  subtext: string;
  cta: LinkRef;
}

export interface Accreditation {
  id: string;
  title: string;
  description: string;
  logo?: ImageRef | null;
  placeholder?: boolean;
}

export interface Partner {
  id: string;
  name: string;
  logo: ImageRef;
  url?: string | null;
  category?: string | null;
}

export interface SdgGoal {
  number: number;
  title: string;
  /** Official SDG colour, used for the number tile (no official icons are copied). */
  color: string;
  relatedTo: string;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  alignment: string;
}

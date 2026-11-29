import "server-only";
import { db } from "@/lib/db";
import { MAX_FEATURED_CAMPAIGNS } from "@/lib/scheduling";
import { readingTimeMinutes } from "@/lib/richtext-builders";
import type { JSONContent } from "@tiptap/core";

/**
 * Resource-specific rules that the generic schema cannot express.
 * Each hook may adjust `data` and returns field errors (empty object = OK).
 */
type Hook = (args: {
  data: Record<string, unknown>;
  existing: Record<string, unknown> | null;
  id: string | null;
  now: Date;
}) => Promise<Record<string, string>>;

/** FR-033 / Prompt 3.2: at most two featured campaigns at a time (among campaigns that have not ended). */
export async function featuredCampaignError(id: string | null, now = new Date()): Promise<string | null> {
  const others = await db.campaign.count({
    where: {
      featured: true,
      status: { not: "ARCHIVED" },
      endDate: { gte: now },
      ...(id ? { id: { not: id } } : {}),
    },
  });
  return others >= MAX_FEATURED_CAMPAIGNS
    ? `Only ${MAX_FEATURED_CAMPAIGNS} campaigns can be featured at one time. Unfeature another campaign first.`
    : null;
}

export const hooks: Record<string, Hook> = {
  campaigns: async ({ data, id, now }) => {
    const errors: Record<string, string> = {};
    const start = data.startDate as Date | null;
    const end = data.endDate as Date | null;
    if (start && end && end < start) errors.endDate = "End date must be on or after the start date.";
    if (data.featured === true && (!end || end >= now)) {
      const err = await featuredCampaignError(id, now);
      if (err) errors.featured = err;
    }
    return errors;
  },
  blog: async ({ data }) => {
    data.readingTime = readingTimeMinutes(data.body as JSONContent);
    return {};
  },
  statistics: async ({ data, existing }) => {
    if (!existing || existing.value !== data.value) data.valueUpdatedAt = new Date();
    return {};
  },
  events: async ({ data }) => {
    const s = data.startsAt as Date | null;
    const e = data.endsAt as Date | null;
    const errors: Record<string, string> = {};
    if (s && e && e < s) errors.endsAt = "End must be after the start.";
    return errors;
  },
  videos: async ({ data }) => {
    const id = String(data.videoId ?? "");
    const errors: Record<string, string> = {};
    if (data.provider === "YOUTUBE" && !/^[A-Za-z0-9_-]{11}$/.test(id))
      errors.videoId = "A YouTube video ID has 11 characters.";
    if (data.provider === "VIMEO" && !/^\d{6,12}$/.test(id)) errors.videoId = "A Vimeo video ID is a number.";
    return errors;
  },
  "hero-slides": async ({ data }) => {
    const href = String(data.ctaHref ?? "");
    const errors: Record<string, string> = {};
    if (!/^(\/(?!\/)|https:\/\/)/.test(href))
      errors.ctaHref = "Use a site path starting with / or a full https:// URL.";
    return errors;
  },
};

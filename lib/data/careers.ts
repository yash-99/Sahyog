import "server-only";
import { db } from "@/lib/db";
import { visibleWhere } from "@/lib/scheduling";
import type { RichText } from "@/lib/types/content";

/** Published job postings that have not closed (FR-085). Expired postings are hidden automatically. */
export function openJobsWhere(now = new Date()) {
  return { ...visibleWhere(now), OR: [{ closingDate: null }, { closingDate: { gte: now } }] };
}

export async function listOpenJobs(now = new Date()) {
  const rows = await db.jobPosting.findMany({
    where: openJobsWhere(now),
    orderBy: [{ closingDate: "asc" }, { createdAt: "desc" }],
  });
  return rows.map((j) => ({
    id: j.id,
    slug: j.slug,
    title: j.title,
    location: j.location,
    type: j.type,
    description: j.description as RichText,
    closingDate: j.closingDate?.toISOString() ?? null,
    publishedAt: j.publishedAt?.toISOString() ?? null,
  }));
}

export const jobTypeLabels: Record<string, string> = {
  FULL_TIME: "Full time",
  PART_TIME: "Part time",
  INTERNSHIP: "Internship",
  VOLUNTEER: "Volunteer",
  CONTRACT: "Contract",
};

import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { jobTypeLabels, listOpenJobs } from "@/lib/data/careers";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { jobPostingJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = buildMetadata({
  title: "Careers",
  description: "Open roles and internships at Sahyog Vikas Foundation.",
  path: "/careers",
});
export const dynamic = "force-dynamic";

/** Careers (FR-085): published, unexpired postings only. */
export default async function CareersPage() {
  const jobs = await listOpenJobs();
  return (
    <>
      <PageHero
        title="Careers"
        summary="Join a team working to improve the quality of life in rural communities."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Careers" }]}
      />
      <Container className="max-w-4xl py-12">
        {jobs.length === 0 ? (
          <p className="text-muted">
            There are no open roles right now. You can still{" "}
            <Link href="/get-involved/volunteer" className="text-primary-700 underline">
              volunteer
            </Link>{" "}
            or{" "}
            <Link href="/get-involved/internship" className="text-primary-700 underline">
              apply for an internship
            </Link>
            .
          </p>
        ) : (
          <ul className="space-y-6">
            {jobs.map((j) => (
              <li
                key={j.id}
                id={j.slug}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <JsonLd data={jobPostingJsonLd(j)} />
                <h2 className="text-xl font-bold text-primary-900">{j.title}</h2>
                <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
                  <div className="flex gap-1">
                    <dt>Location:</dt>
                    <dd className="font-medium text-ink">{j.location}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Type:</dt>
                    <dd className="font-medium text-ink">{jobTypeLabels[j.type]}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Closing date:</dt>
                    <dd className="font-medium text-ink">
                      {j.closingDate ? formatDate(j.closingDate) : "Open until filled"}
                    </dd>
                  </div>
                </dl>
                <RichTextContent content={j.description} className="mt-4" />
                <Link
                  href={
                    j.type === "INTERNSHIP"
                      ? `/get-involved/internship?job=${j.slug}`
                      : `/careers/apply?job=${j.slug}`
                  }
                  className="mt-6 inline-flex rounded-full bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"
                >
                  Apply<span className="sr-only"> for {j.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}

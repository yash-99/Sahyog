import type { Metadata } from "next";
import { FormPage } from "@/components/templates/FormPage";
import { FormSection } from "@/components/forms/FormSection";
import { listOpenJobs } from "@/lib/data/careers";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Apply for a job",
  description: "Apply for an open role at Sahyog Vikas Foundation.",
  path: "/careers/apply",
  noIndex: true,
});
export const dynamic = "force-dynamic";

/** General application form with the job pre-selected via ?job=slug (Prompt 4.3). */
export default async function ApplyPage({ searchParams }: PageProps<"/careers/apply">) {
  const jobs = (await listOpenJobs()).filter((j) => j.type !== "INTERNSHIP");
  const jobSlug = (await searchParams).job;
  const selected = jobs.find((j) => j.slug === jobSlug);
  return (
    <FormPage
      title="Apply for a job"
      summary="Tell us about yourself and attach your resume."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Careers", href: "/careers" }, { label: "Apply" }]}
    >
      <FormSection
        form="CAREERS"
        dynamicOptions={{ jobId: jobs.map((j) => ({ value: j.id, label: `${j.title} (${j.location})` })) }}
        defaults={selected ? { jobId: selected.id } : {}}
      />
    </FormPage>
  );
}

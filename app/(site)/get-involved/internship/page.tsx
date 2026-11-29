import type { Metadata } from "next";
import { FormPage } from "@/components/templates/FormPage";
import { FormSection } from "@/components/forms/FormSection";
import { listOpenJobs } from "@/lib/data/careers";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Internships",
  description: "Apply for an internship with Sahyog Vikas Foundation.",
  path: "/get-involved/internship",
});
export const dynamic = "force-dynamic";

/** FR-081: internship application with resume upload. ?job=slug pre-selects an internship posting. */
export default async function Page({ searchParams }: PageProps<"/get-involved/internship">) {
  const jobs = (await listOpenJobs()).filter((j) => j.type === "INTERNSHIP");
  const jobSlug = (await searchParams).job;
  const selected = jobs.find((j) => j.slug === jobSlug);
  return (
    <FormPage
      title="Internships"
      summary="Apply for an internship with Sahyog Vikas Foundation."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Get Involved", href: "/get-involved" },
        { label: "Internships" },
      ]}
    >
      <FormSection
        form="INTERNSHIP"
        dynamicOptions={{ jobId: jobs.map((j) => ({ value: j.id, label: `${j.title} (${j.location})` })) }}
        defaults={selected ? { jobId: selected.id } : {}}
      />
    </FormPage>
  );
}

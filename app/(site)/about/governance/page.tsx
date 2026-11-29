import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { DocumentLibrary } from "@/components/templates/DocumentLibrary";
import { listDocumentsByYear } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Good governance",
  description: "Registration details, audited financials and policies of Sahyog Vikas Foundation.",
  path: "/about/governance",
});

/** Good Governance (FR-053): registration details, audited financials and policy documents. */
export default async function GovernancePage() {
  const docs = await listDocumentsByYear(["POLICY", "FINANCIAL", "REGISTRATION", "ANNUAL_REPORT"]);
  return (
    <>
      <PageHero
        title="Good governance"
        summary="We believe in transparency and accountability to our donors, partners and communities."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
          { label: "Good governance" },
        ]}
      />
      <Container className="max-w-4xl space-y-10 py-12">
        <section aria-labelledby="registration" className="rounded-2xl bg-blush-50 p-6">
          <h2 id="registration" className="text-xl font-bold text-primary-900">
            Registration details
          </h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-semibold">Legal name</dt>
              <dd>Sahyog Vikas Foundation</dd>
            </div>
            <div>
              <dt className="font-semibold">Established</dt>
              <dd>2011</dd>
            </div>
            {/* TODO(org): registration number, 12A/80G, CSR-1 and FCRA details are not in the organisation profile. */}
            <div>
              <dt className="font-semibold">Registration number</dt>
              <dd className="text-muted">To be confirmed by the organisation</dd>
            </div>
            <div>
              <dt className="font-semibold">12A / 80G / CSR-1</dt>
              <dd className="text-muted">To be confirmed by the organisation</dd>
            </div>
          </dl>
        </section>
        <DocumentLibrary groups={docs} />
      </Container>
    </>
  );
}

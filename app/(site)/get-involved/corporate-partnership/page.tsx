import type { Metadata } from "next";
import { FormPage } from "@/components/templates/FormPage";
import { FormSection } from "@/components/forms/FormSection";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "CSR Partnership",
  description: "Partner with Sahyog Vikas Foundation through CSR.",
  path: "/get-involved/corporate-partnership",
});
export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <FormPage
      title="CSR Partnership"
      summary="Partner with Sahyog Vikas Foundation through CSR."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Get Involved", href: "/get-involved" },
        { label: "CSR Partnership" },
      ]}
    >
      <FormSection form="CORPORATE" />
    </FormPage>
  );
}

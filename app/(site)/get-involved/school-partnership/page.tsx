import type { Metadata } from "next";
import { FormPage } from "@/components/templates/FormPage";
import { FormSection } from "@/components/forms/FormSection";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "School Partnership",
  description: "Bring our education and infrastructure programmes to your school.",
  path: "/get-involved/school-partnership",
});
export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <FormPage
      title="School Partnership"
      summary="Bring our education and infrastructure programmes to your school."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Get Involved", href: "/get-involved" },
        { label: "School Partnership" },
      ]}
    >
      <FormSection form="SCHOOL" />
    </FormPage>
  );
}

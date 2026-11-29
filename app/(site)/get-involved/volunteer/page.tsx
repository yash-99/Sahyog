import type { Metadata } from "next";
import { FormPage } from "@/components/templates/FormPage";
import { FormSection } from "@/components/forms/FormSection";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Volunteer",
  description: "Register to volunteer with Sahyog Vikas Foundation.",
  path: "/get-involved/volunteer",
});
export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <FormPage
      title="Volunteer"
      summary="Register to volunteer with Sahyog Vikas Foundation."
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Get Involved", href: "/get-involved" },
        { label: "Volunteer" },
      ]}
    >
      <FormSection form="VOLUNTEER" />
    </FormPage>
  );
}

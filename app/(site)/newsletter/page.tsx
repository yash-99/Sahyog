import type { Metadata } from "next";
import { FormPage } from "@/components/templates/FormPage";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
import { issueFormToken } from "@/forms/spam";
import { getSetting } from "@/lib/data/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Newsletter",
  description: "Sign up for email updates from Sahyog Vikas Foundation.",
  path: "/newsletter",
});
export const dynamic = "force-dynamic";

export default async function NewsletterPage() {
  const consent = await getSetting<{ text: string }>("newsletterConsent", {
    text: "I agree to receive email updates.",
  });
  return (
    <FormPage
      title="Newsletter"
      summary="Stories of change, campaign news and annual reports in your inbox. You can unsubscribe at any time."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Newsletter" }]}
    >
      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-gray-100 sm:p-8">
        <h2 className="text-2xl font-bold text-primary-900">Subscribe</h2>
        <p className="mt-1 text-muted">We will send you an email to confirm your address first.</p>
        <NewsletterForm token={issueFormToken("NEWSLETTER")} consentText={consent.text} />
      </div>
    </FormPage>
  );
}

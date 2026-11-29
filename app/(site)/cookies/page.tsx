import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { CookiePreferences } from "@/components/consent/CookiePreferences";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Cookie settings",
  description: "How this website uses cookies and how to change your choices.",
  path: "/cookies",
});

/** Cookie categories explained, with controls (FR-093). TODO: Legal review required for this wording. */
export default function CookiesPage() {
  return (
    <>
      <PageHero
        title="Cookie settings"
        summary="Choose which cookies this website may use."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cookie settings" }]}
      />
      <Container className="max-w-3xl space-y-8 py-12">
        <div className="prose-content">
          <p>
            Cookies are small files stored in your browser. We keep your choice in a cookie called{" "}
            <code>sv_consent</code> for 12 months. You can change it here at any time.
          </p>
          <h2>Categories</h2>
          <ul>
            <li>
              <strong>Essential:</strong> always on. Your cookie choice, and a sign-in cookie for staff using
              the admin panel.
            </li>
            <li>
              <strong>Analytics:</strong> off unless you allow it. If the organisation enables analytics, it
              is loaded only after you accept.
            </li>
            <li>
              <strong>Third-party embeds:</strong> off unless you allow it. YouTube, Vimeo and Google Maps may
              set their own cookies when their content loads. Videos never load until you press play.
            </li>
          </ul>
          <p className="text-sm text-muted">Placeholder wording pending legal review.</p>
        </div>
        <CookiePreferences />
      </Container>
    </>
  );
}

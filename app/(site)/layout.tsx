import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { AnalyticsLoader } from "@/components/consent/AnalyticsLoader";
import { getSetting, getSiteChrome } from "@/lib/data/site";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
import { issueFormToken } from "@/forms/spam";

// Content pages are cached and refreshed at most every 60 seconds; admin changes revalidate immediately.
export const revalidate = 60;

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [site, consent] = await Promise.all([
    getSiteChrome(),
    getSetting<{ text: string }>("newsletterConsent", { text: "I agree to receive email updates." }),
  ]);
  return (
    <>
      <SkipLink />
      <Header orgName={site.org.name} logo={site.org.logo} navigation={site.navigation} cta={site.cta} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer
        org={{
          name: site.org.name,
          about: site.org.about,
          logo: site.org.logo,
          addressLines: site.org.address.lines,
          postalCode: site.org.address.postalCode,
          phone: site.org.phone,
          email: site.org.email,
        }}
        quickLinks={site.quickLinks}
        legalLinks={site.legalLinks}
        socialLinks={site.socialLinks}
        newsletterSlot={
          <NewsletterForm token={issueFormToken("NEWSLETTER")} consentText={consent.text} variant="dark" />
        }
      />
      <WhatsAppButton enabled={site.whatsapp.enabled} number={site.whatsapp.number} />
      <CookieBanner />
      <AnalyticsLoader gaId={process.env.NEXT_PUBLIC_GA_ID || undefined} />
    </>
  );
}

import type { Metadata } from "next";
import { FormPage } from "@/components/templates/FormPage";
import { FormSection } from "@/components/forms/FormSection";
import { MapEmbed } from "@/components/ui/MapEmbed";
import { Icon } from "@/components/ui/Icon";
import { getSiteChrome } from "@/lib/data/site";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us",
  description: "Contact Sahyog Vikas Foundation: office address in Vaghodia, Vadodara, phone and email.",
  path: "/contact",
});
export const dynamic = "force-dynamic";

/** Contact Us (FR-084): office address, phone, email, map and contact form. */
export default async function ContactPage() {
  const { org } = await getSiteChrome();
  const address = [...org.address.lines, org.address.postalCode, org.address.country]
    .filter(Boolean)
    .join(", ");
  return (
    <FormPage
      title="Contact Us"
      summary="We would love to hear from you. Visit us, call, email, or send a message."
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      aside={
        <>
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
            <h2 className="text-lg font-bold text-primary-900">{org.name}</h2>
            <address className="mt-4 space-y-4 text-sm not-italic">
              <p className="flex gap-3">
                <Icon name="mapPin" className="mt-0.5 h-5 w-5 shrink-0 text-primary-700" />
                <span>
                  <span className="block font-semibold">Office</span>
                  {org.address.lines.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                  {org.address.postalCode && <span className="block">PIN {org.address.postalCode}</span>}
                </span>
              </p>
              <p className="flex gap-3">
                <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-primary-700" />
                <span>
                  <span className="block font-semibold">Phone</span>
                  <a href={`tel:${org.phone.tel}`} className="text-primary-700 underline">
                    {org.phone.display}
                  </a>
                </span>
              </p>
              <p className="flex gap-3">
                <Icon name="mail" className="mt-0.5 h-5 w-5 shrink-0 text-primary-700" />
                <span className="min-w-0">
                  <span className="block font-semibold">Email</span>
                  <a href={`mailto:${org.email}`} className="break-all text-primary-700 underline">
                    {org.email}
                  </a>
                </span>
              </p>
            </address>
          </div>
          <MapEmbed
            query={address}
            enabled={siteConfig.features.contactMap}
            title={`Map showing the ${org.name} office`}
          />
        </>
      }
    >
      <FormSection form="CONTACT" />
    </FormPage>
  );
}

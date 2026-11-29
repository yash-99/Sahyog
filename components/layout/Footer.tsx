import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import type { LinkRef } from "@/lib/types/content";

export interface FooterProps {
  org: {
    name: string;
    about: string;
    logo: { src: string; alt: string };
    addressLines: readonly string[];
    postalCode?: string | null;
    phone: { display: string; tel: string };
    email: string;
  };
  quickLinks: LinkRef[];
  legalLinks: LinkRef[];
  socialLinks: { platform: string; label: string; url: string }[];
  newsletterSlot?: ReactNode;
}

/** Global footer (FR-005): organisation, address, contact, quick links, social links and legal links. */
export function Footer({ org, quickLinks, legalLinks, socialLinks, newsletterSlot }: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-primary-900 text-primary-50" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-white p-1.5">
              <Image src={org.logo.src} alt="" width={56} height={47} className="h-11 w-auto" />
            </span>
            <p className="text-lg font-bold text-white">{org.name}</p>
          </div>
          <p className="mt-4 text-sm leading-6 text-primary-100">{org.about}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent-300">Contact</h3>
          <address className="mt-4 space-y-3 text-sm not-italic leading-6 text-primary-100">
            <p className="flex gap-2">
              <Icon name="mapPin" className="mt-0.5 h-5 w-5 shrink-0 text-accent-300" />
              <span>
                {org.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
                {org.postalCode && <span className="block">PIN {org.postalCode}</span>}
              </span>
            </p>
            <p className="flex gap-2">
              <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-accent-300" />
              <a href={`tel:${org.phone.tel}`} className="hover:text-white hover:underline">
                {org.phone.display}
              </a>
            </p>
            <p className="flex gap-2">
              <Icon name="mail" className="mt-0.5 h-5 w-5 shrink-0 text-accent-300" />
              <a href={`mailto:${org.email}`} className="break-all hover:text-white hover:underline">
                {org.email}
              </a>
            </p>
          </address>
        </div>

        <nav aria-labelledby="footer-quick-links">
          <h3
            id="footer-quick-links"
            className="text-sm font-semibold uppercase tracking-wider text-accent-300"
          >
            Quick links
          </h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-1">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-primary-100 hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-accent-300">Stay in touch</h3>
          {newsletterSlot ?? (
            <p className="mt-4 text-sm text-primary-100">
              <Link href="/newsletter" className="underline hover:text-white">
                Subscribe to our newsletter
              </Link>
            </p>
          )}
          {socialLinks.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3" aria-label="Social media">
              {socialLinks.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-primary-700 px-3 py-1.5 text-sm text-primary-100 hover:border-white hover:text-white"
                  >
                    {s.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
      <div className="border-t border-primary-800">
        <Container className="flex flex-col gap-3 py-5 text-sm text-primary-200 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {org.name}. All rights reserved.
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
    </footer>
  );
}

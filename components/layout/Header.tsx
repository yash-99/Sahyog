import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { DesktopNav } from "@/components/layout/DesktopNav";
import { MobileNav } from "@/components/layout/MobileNav";
import { Logo } from "@/components/layout/Logo";
import { Icon } from "@/components/ui/Icon";
import type { LinkRef, NavItem } from "@/lib/types/content";

/** Global header (FR-003, FR-004): logo, main navigation and a persistent "Get Involved" button. */
export function Header({
  orgName,
  logo,
  navigation,
  cta,
}: {
  orgName: string;
  logo: { src: string; alt: string };
  navigation: NavItem[];
  cta: LinkRef;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <Container className="flex h-20 items-center justify-between gap-2 sm:gap-4">
        <Logo name={orgName} logo={logo} />
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <DesktopNav items={navigation} />
          <Link
            href="/search"
            className="hidden h-10 w-10 items-center justify-center rounded-full text-primary-900 hover:bg-primary-50 sm:inline-flex"
          >
            <Icon name="search" />
            <span className="sr-only">Search</span>
          </Link>
          <Link
            href={cta.href}
            className="inline-flex shrink-0 rounded-full bg-accent-400 px-3 py-2 text-xs font-semibold text-ink shadow-sm hover:bg-accent-300 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            {cta.label}
          </Link>
          <MobileNav items={navigation} cta={cta} />
        </div>
      </Container>
    </header>
  );
}

import "server-only";
import { db } from "@/lib/db";
import { organization as fallbackOrg, type Organization } from "@/content/organization";
import type { LinkRef, NavItem } from "@/lib/types/content";

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.siteSetting.findUnique({ where: { key } });
  return (row?.value as T | undefined) ?? fallback;
}

/** Global header/footer data from the database (FR-003, FR-005, FR-108). */
export async function getSiteChrome() {
  const [org, cta, whatsapp, items, social] = await Promise.all([
    getSetting<Organization>("organization", fallbackOrg),
    getSetting<LinkRef>("getInvolvedCta", { label: "Get Involved", href: "/get-involved" }),
    getSetting<{ enabled: boolean; number: string }>("whatsapp", { enabled: false, number: "" }),
    db.navigationItem.findMany({
      orderBy: [{ displayOrder: "asc" }],
      include: { page: { select: { slug: true } } },
    }),
    db.socialLink.findMany({ where: { enabled: true }, orderBy: { displayOrder: "asc" } }),
  ]);
  const href = (i: (typeof items)[number]) => i.url ?? (i.page ? `/${i.page.slug}` : undefined);
  const navigation: NavItem[] = items
    .filter((i) => i.location === "HEADER" && !i.parentId)
    .map((i) => {
      const children = items
        .filter((c) => c.parentId === i.id)
        .map((c) => ({ label: c.label, href: href(c) }));
      return { label: i.label, href: href(i), children: children.length ? children : undefined };
    });
  const links = (loc: "FOOTER_QUICK" | "FOOTER_LEGAL"): LinkRef[] =>
    items.filter((i) => i.location === loc).map((i) => ({ label: i.label, href: href(i) ?? "#" }));
  return {
    org: { ...fallbackOrg, ...org },
    navigation,
    cta,
    quickLinks: links("FOOTER_QUICK"),
    legalLinks: links("FOOTER_LEGAL"),
    socialLinks: social.map((s) => ({ platform: s.platform, label: s.label, url: s.url })),
    whatsapp,
  };
}

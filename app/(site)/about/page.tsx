import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StandardPage } from "@/components/templates/StandardPage";
import { getPage } from "@/lib/data/pages";
import { getSiteChrome } from "@/lib/data/site";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("about");
  if (!page) return {};
  return buildMetadata({
    title: page.seo.metaTitle ?? page.title,
    description: page.seo.metaDescription ?? page.summary,
    path: "/about",
    image: page.seo.ogImage ?? page.heroImage?.src,
  });
}

/** About Us (FR-050): editable long-form content from the CMS. */
export default async function AboutPage() {
  const [page, { org }] = await Promise.all([getPage("about"), getSiteChrome()]);
  if (!page) notFound();
  return (
    <StandardPage
      title={page.title}
      summary={page.summary}
      heroImage={page.heroImage}
      body={page.body}
      sidebar={
        <div className="rounded-2xl bg-blush-50 p-6">
          <h2 className="text-lg font-bold text-primary-900">At a glance</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-semibold">Established</dt>
              <dd className="text-muted">{org.established}</dd>
            </div>
            <div>
              <dt className="font-semibold">Presence</dt>
              <dd className="text-muted">{org.presence.join(", ")}</dd>
            </div>
            <div>
              <dt className="font-semibold">Office</dt>
              <dd className="text-muted">{org.address.lines.join(", ")}</dd>
            </div>
          </dl>
        </div>
      }
    />
  );
}

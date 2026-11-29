import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StandardPage } from "@/components/templates/StandardPage";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { Icon } from "@/components/ui/Icon";
import { JsonLd } from "@/components/ui/JsonLd";
import { getEvent } from "@/lib/data/events";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { eventJsonLd } from "@/lib/structured-data";

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await getEvent(slug);
  return e
    ? buildMetadata({
        title: e.title,
        description: `${formatDate(e.startsAt)} · ${e.venue}`,
        path: `/events/${slug}`,
        image: e.image?.src,
      })
    : {};
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const e = await getEvent(slug);
  if (!e) notFound();
  const upcoming = new Date(e.startsAt) > new Date();
  return (
    <>
      <JsonLd data={eventJsonLd(e)} />
      <StandardPage
        title={e.title}
        heroImage={e.image}
        body={e.description}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Events", href: "/events" }, { label: e.title }]}
        sidebar={
          <div className="space-y-4 rounded-2xl bg-blush-50 p-6 text-sm">
            <p className="flex gap-2">
              <Icon name="calendar" className="h-5 w-5 text-primary-700" />
              <span>
                <time dateTime={e.startsAt}>
                  {formatDate(e.startsAt, { weekday: "long", hour: "2-digit", minute: "2-digit" })}
                </time>{" "}
                IST
                {e.endsAt && (
                  <>
                    {" "}
                    to{" "}
                    <time dateTime={e.endsAt}>
                      {formatDate(e.endsAt, { hour: "2-digit", minute: "2-digit" })}
                    </time>
                  </>
                )}
              </span>
            </p>
            <p className="flex gap-2">
              <Icon name="mapPin" className="h-5 w-5 text-primary-700" />
              <span>{e.venue}</span>
            </p>
            {e.registrationUrl && upcoming && (
              <ExternalLink
                href={e.registrationUrl}
                className="inline-flex rounded-full bg-primary-700 px-5 py-2.5 font-semibold text-white hover:bg-primary-800"
              >
                Register for this event
              </ExternalLink>
            )}
            {!upcoming && <p className="font-medium">This event has taken place.</p>}
          </div>
        }
      />
    </>
  );
}

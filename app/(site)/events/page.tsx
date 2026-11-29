import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { listEvents } from "@/lib/data/events";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Events and workshops",
  description: "Upcoming and past events by Sahyog Vikas Foundation.",
  path: "/events",
});

type Ev = Awaited<ReturnType<typeof listEvents>>["upcoming"][number];
function EventList({ events, empty }: { events: Ev[]; empty: string }) {
  if (!events.length) return <p className="text-muted">{empty}</p>;
  return (
    <ul className="space-y-4">
      {events.map((e) => (
        <li
          key={e.slug}
          className="flex flex-col gap-2 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-medium text-accent-700">
              <time dateTime={e.startsAt}>
                {formatDate(e.startsAt, { weekday: "short", hour: "2-digit", minute: "2-digit" })}
              </time>
            </p>
            <h3 className="mt-1 text-lg font-semibold text-primary-900">
              <Link href={`/events/${e.slug}`} className="hover:underline">
                {e.title}
              </Link>
            </h3>
            <p className="text-sm text-muted">{e.venue}</p>
          </div>
          {e.registrationUrl && new Date(e.startsAt) > new Date() && (
            <ExternalLink
              href={e.registrationUrl}
              className="shrink-0 rounded-full border border-primary-700 px-4 py-2 text-sm font-semibold text-primary-800 hover:bg-primary-50"
            >
              Register
            </ExternalLink>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Events and workshops (FR-046). */
export default async function EventsPage() {
  const { upcoming, past } = await listEvents();
  return (
    <>
      <PageHero
        title="Events and workshops"
        summary="Join our workshops, awareness drives and celebrations."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Events" }]}
      />
      <Container className="max-w-4xl space-y-12 py-12">
        <section aria-labelledby="upcoming">
          <h2 id="upcoming" className="mb-4 text-2xl font-bold text-primary-900">
            Upcoming
          </h2>
          <EventList events={upcoming} empty="No upcoming events right now." />
        </section>
        <section aria-labelledby="past">
          <h2 id="past" className="mb-4 text-2xl font-bold text-primary-900">
            Past events
          </h2>
          <EventList events={past} empty="No past events yet." />
        </section>
      </Container>
    </>
  );
}

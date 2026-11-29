import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { RichTextContent } from "@/components/ui/RichTextContent";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "@/components/templates/PageHero";
import { formatDate } from "@/lib/format";
import type { Campaign } from "@/lib/types/content";
import { VideoEmbed } from "@/components/ui/VideoEmbed";

/** CampaignPage template (FR-030): title, story, image or video, dates and a call to action. */
export function CampaignPage({ campaign, archived = false }: { campaign: Campaign; archived?: boolean }) {
  const { title, description, story, image, videoUrl, startDate, endDate, programme } = campaign;
  return (
    <article>
      <PageHero
        title={title}
        summary={description}
        image={videoUrl ? null : image}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Campaigns", href: "/campaigns" },
          { label: title },
        ]}
      >
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm">
          <Icon name="calendar" className="h-4 w-4" />
          <span>
            <time dateTime={startDate}>{formatDate(startDate)}</time> –{" "}
            <time dateTime={endDate}>{formatDate(endDate)}</time>
          </span>
        </p>
        {archived && (
          <p className="mt-3 inline-block rounded bg-accent-400 px-2 py-0.5 text-sm font-semibold text-ink">
            This campaign has ended
          </p>
        )}
      </PageHero>
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {videoUrl && (
            <VideoEmbed url={videoUrl} title={title} poster={image ?? undefined} className="mb-10" />
          )}
          <RichTextContent content={story} />
          {programme && (
            <p className="mt-8 text-sm text-muted">
              Part of our{" "}
              <Link href={`/our-work/${programme.slug}`} className="font-semibold text-primary-700 underline">
                {programme.name}
              </Link>{" "}
              work.
            </p>
          )}
          {!archived && (
            <div className="mt-10 rounded-2xl bg-blush-50 p-6">
              <h2 className="text-xl font-bold text-primary-900">Support this campaign</h2>
              <p className="mt-2 text-muted">
                Volunteer, partner with us through CSR, or donate materials and equipment.
              </p>
              <ButtonLink href="/get-involved" className="mt-4">
                Get involved
              </ButtonLink>
            </div>
          )}
        </div>
      </Container>
    </article>
  );
}

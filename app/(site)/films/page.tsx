import type { Metadata } from "next";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { VideoEmbed } from "@/components/ui/VideoEmbed";
import { listVideos } from "@/lib/data/media";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Films",
  description: "Films and videos about Sahyog Vikas Foundation's work.",
  path: "/films",
});

/**
 * Films and audio-visual library (FR-044). Only YouTube and Vimeo are allowed. Each player loads only after the
 * visitor clicks play, so no third-party request or cookie happens on page load (privacy, FR-093).
 */
export default async function FilmsPage() {
  const videos = await listVideos();
  return (
    <>
      <PageHero
        title="Films"
        summary="Watch our work in the field."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Media Centre" }, { label: "Films" }]}
      />
      <Container className="py-12">
        <p className="mb-8 max-w-3xl text-sm text-muted">
          Videos are hosted on YouTube or Vimeo. Nothing is loaded from those sites until you press play; they
          may then set their own cookies.
        </p>
        {videos.length === 0 && <p className="text-muted">No films yet.</p>}
        <ul className="grid gap-8 md:grid-cols-2">
          {videos.map((v) => (
            <li key={v.id}>
              <VideoEmbed
                provider={v.provider}
                videoId={v.videoId}
                title={v.title}
                poster={v.thumbnail ?? undefined}
              />
              <h2 className="mt-3 text-lg font-semibold text-primary-900">{v.title}</h2>
              <p className="text-sm text-muted">
                <time dateTime={v.date}>{formatDate(v.date)}</time>
                {v.description ? ` · ${v.description}` : ""}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}

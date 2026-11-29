import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { listGallery } from "@/lib/data/media";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Gallery",
  description: "Glimpses of Sahyog Vikas Foundation projects.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const items = await listGallery();
  return (
    <>
      <PageHero
        title="Glimpses of our projects"
        summary="Ponds, schools, community spaces and more."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Media Centre" }, { label: "Gallery" }]}
      />
      <Container className="py-12">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {items.map((g) => (
            <li key={g.id}>
              <figure>
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-primary-50">
                  <Image
                    src={g.image.src}
                    alt={g.image.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 50vw"
                    className="object-cover"
                  />
                </div>
                {g.caption && <figcaption className="mt-2 text-sm text-muted">{g.caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}

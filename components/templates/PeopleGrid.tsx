import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import type { ImageRef } from "@/lib/types/content";

/** Grid of profiles (FR-051), sorted by display order. Default avatar when no photo. */
export function PeopleGrid({
  people,
}: {
  people: { id: string; name: string; designation: string; bio: string | null; photo: ImageRef | null }[];
}) {
  if (people.length === 0) return <p className="text-muted">Profiles will be added soon.</p>;
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="people-grid">
      {people.map((p) => (
        <li key={p.id} className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm">
          <div className="relative mx-auto h-28 w-28 overflow-hidden rounded-full bg-primary-50 ring-4 ring-primary-100">
            {p.photo ? (
              <Image
                src={p.photo.src}
                alt={p.photo.alt || `Photo of ${p.name}`}
                fill
                sizes="112px"
                className="object-cover"
              />
            ) : (
              <span
                className="flex h-full w-full items-center justify-center text-primary-700"
                role="img"
                aria-label="No photo available"
              >
                <Icon name="user" className="h-14 w-14" />
              </span>
            )}
          </div>
          <h2 className="mt-4 text-lg font-bold text-primary-900">{p.name}</h2>
          <p className="text-sm font-medium text-accent-700">{p.designation}</p>
          {p.bio && <p className="mt-3 text-sm text-muted">{p.bio}</p>}
        </li>
      ))}
    </ul>
  );
}

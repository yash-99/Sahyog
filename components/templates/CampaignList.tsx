import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Campaign } from "@/lib/types/content";

export function CampaignList({ campaigns, empty }: { campaigns: Campaign[]; empty: string }) {
  if (campaigns.length === 0) return <p className="text-muted">{empty}</p>;
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {campaigns.map((c) => (
        <li
          key={c.slug}
          className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
        >
          <div className="relative aspect-[16/10] bg-primary-50">
            {c.image && (
              <Image
                src={c.image.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex flex-1 flex-col p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-accent-700">
              <time dateTime={c.startDate}>{formatDate(c.startDate)}</time> –{" "}
              <time dateTime={c.endDate}>{formatDate(c.endDate)}</time>
            </p>
            <h2 className="mt-2 text-xl font-bold text-primary-900">
              <Link href={`/campaigns/${c.slug}`} className="hover:underline">
                {c.title}
              </Link>
            </h2>
            <p className="mt-2 flex-1 text-sm text-muted">{c.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";

/** Accessible pagination (Prompt 5.1). `base` already includes any filter query. */
export function Pagination({
  page,
  pageCount,
  href,
}: {
  page: number;
  pageCount: number;
  href: (p: number) => string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          className="rounded-full border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
          rel="prev"
        >
          Previous
        </Link>
      ) : (
        <span
          className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-400"
          aria-hidden="true"
        >
          Previous
        </span>
      )}
      <ul className="flex gap-1">
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
          <li key={p}>
            <Link
              href={href(p)}
              aria-current={p === page ? "page" : undefined}
              aria-label={`Page ${p}`}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm ${p === page ? "bg-primary-700 font-semibold text-white" : "hover:bg-gray-100"}`}
            >
              {p}
            </Link>
          </li>
        ))}
      </ul>
      {page < pageCount ? (
        <Link
          href={href(page + 1)}
          className="rounded-full border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
          rel="next"
        >
          Next
        </Link>
      ) : (
        <span
          className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-400"
          aria-hidden="true"
        >
          Next
        </span>
      )}
    </nav>
  );
}

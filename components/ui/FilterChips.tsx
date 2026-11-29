import Link from "next/link";

/** Category / tag filter as plain links (works without JavaScript). */
export function FilterChips({
  label,
  options,
  active,
  href,
}: {
  label: string;
  options: { value: string; label: string }[];
  active: string;
  href: (v: string) => string;
}) {
  if (options.length === 0) return null;
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-muted">{label}:</span>
      {[{ value: "", label: "All" }, ...options].map((o) => (
        <Link
          key={o.value || "all"}
          href={href(o.value)}
          aria-current={active === o.value ? "page" : undefined}
          className={`rounded-full px-3 py-1.5 text-sm ${active === o.value ? "bg-primary-700 text-white" : "bg-gray-100 text-ink hover:bg-primary-50"}`}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}

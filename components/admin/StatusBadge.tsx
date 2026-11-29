const styles: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-800",
  SCHEDULED: "bg-sky-100 text-sky-900",
  PUBLISHED: "bg-primary-100 text-primary-900",
  ARCHIVED: "bg-amber-100 text-amber-900",
  NEW: "bg-sky-100 text-sky-900",
  IN_REVIEW: "bg-amber-100 text-amber-900",
  CLOSED: "bg-gray-100 text-gray-800",
  PENDING: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-primary-100 text-primary-900",
  UNSUBSCRIBED: "bg-gray-100 text-gray-800",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] ?? "bg-gray-100 text-gray-800"}`}
    >
      {status
        .replace("_", " ")
        .toLowerCase()
        .replace(/^\w/, (c) => c.toUpperCase())}
    </span>
  );
}

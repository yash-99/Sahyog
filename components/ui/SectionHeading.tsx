import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  id?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`mb-10 max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-accent-700">{eyebrow}</p>
      )}
      <h2 id={id} className="text-3xl font-bold tracking-tight text-primary-900 sm:text-4xl">
        {title}
      </h2>
      {description && <div className="mt-4 text-lg text-muted">{description}</div>}
    </div>
  );
}

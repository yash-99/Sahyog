import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/templates/PageHero";

export function FormPage({
  title,
  summary,
  breadcrumbs,
  aside,
  children,
}: {
  title: string;
  summary: string;
  breadcrumbs: { label: string; href?: string }[];
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero title={title} summary={summary} breadcrumbs={breadcrumbs} />
      <div className="bg-gray-50">
        <Container
          className={`py-12 ${aside ? "grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]" : "max-w-3xl"}`}
        >
          <div>{children}</div>
          {aside && <aside className="space-y-6">{aside}</aside>}
        </Container>
      </div>
    </>
  );
}

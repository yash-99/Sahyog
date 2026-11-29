import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/templates/PageHero";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Get Involved",
  description:
    "Partner with Sahyog Vikas Foundation through CSR, donate resources, volunteer, intern or bring our programmes to your school.",
  path: "/get-involved",
});

const ways = [
  {
    title: "Partner through CSR",
    body: "Partner for intensive community engagement projects to achieve the highest social return on investment.",
    href: "/get-involved/corporate-partnership",
    cta: "Start a CSR conversation",
  },
  {
    title: "Donate resources",
    body: "Support by providing materials, books, or equipment for schools, Anganwadis and community centres.",
    href: "/contact",
    cta: "Contact us to donate",
  },
  {
    title: "Volunteer",
    body: "Give your time and skills in classrooms, health camps, plantation drives and awareness workshops.",
    href: "/get-involved/volunteer",
    cta: "Register as a volunteer",
  },
  {
    title: "Intern with us",
    body: "Students can join our field and office teams for 1 to 6 months.",
    href: "/get-involved/internship",
    cta: "Apply for an internship",
  },
  {
    title: "School partnership",
    body: "Bring Svanubhav, Nipun, Bal Kalarav and child-friendly school improvements to your school.",
    href: "/get-involved/school-partnership",
    cta: "Partner your school",
  },
  {
    title: "Work with us",
    body: "See current openings at Sahyog Vikas Foundation.",
    href: "/careers",
    cta: "View careers",
  },
];

/** Get Involved (BRD 3.1). Online donations are out of scope for Phase 1. */
export default function GetInvolvedPage() {
  return (
    <>
      <PageHero
        title="Get Involved"
        summary="There are many ways to support our work in education, health, water, environment and community development."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Get Involved" }]}
      />
      <Container className="py-14">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ways.map((w) => (
            <li
              key={w.href + w.title}
              className="flex flex-col rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold text-primary-900">{w.title}</h2>
              <p className="mt-2 flex-1 text-muted">{w.body}</p>
              <Link
                href={w.href}
                className="mt-6 inline-flex items-center gap-1 font-semibold text-primary-700 hover:underline"
              >
                {w.cta}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}

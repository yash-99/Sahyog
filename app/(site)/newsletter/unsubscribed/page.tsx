import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata = { title: "Unsubscribed", robots: { index: false, follow: false } };

export default async function UnsubscribedPage({ searchParams }: PageProps<"/newsletter/unsubscribed">) {
  const ok = (await searchParams).status === "ok";
  return (
    <Container className="max-w-2xl py-24 text-center">
      <h1 className="text-3xl font-bold text-primary-900">
        {ok ? "You have been unsubscribed" : "This link is not valid"}
      </h1>
      <p className="mt-4 text-muted">
        {ok
          ? "You will not receive any more newsletters from us."
          : "If you keep receiving emails, contact us and we will remove you."}
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-full bg-primary-700 px-5 py-2.5 font-semibold text-white"
      >
        Go to the homepage
      </Link>
    </Container>
  );
}

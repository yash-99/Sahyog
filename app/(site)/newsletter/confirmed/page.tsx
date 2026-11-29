import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata = { title: "Newsletter confirmation", robots: { index: false, follow: false } };

const messages: Record<string, { title: string; body: string }> = {
  confirmed: {
    title: "Subscription confirmed",
    body: "Thank you! You will now receive email updates from Sahyog Vikas Foundation.",
  },
  already: { title: "Already confirmed", body: "Your subscription was already confirmed." },
  expired: {
    title: "This link has expired",
    body: "Confirmation links are valid for 48 hours. Please sign up again to get a new link.",
  },
  invalid: { title: "This link is not valid", body: "Please sign up again to get a new confirmation link." },
};

export default async function ConfirmedPage({ searchParams }: PageProps<"/newsletter/confirmed">) {
  const status = String((await searchParams).status ?? "invalid");
  const m = messages[status] ?? messages.invalid;
  return (
    <Container className="max-w-2xl py-24 text-center">
      <h1 className="text-3xl font-bold text-primary-900">{m.title}</h1>
      <p className="mt-4 text-muted">{m.body}</p>
      <Link
        href={status === "confirmed" || status === "already" ? "/" : "/newsletter"}
        className="mt-8 inline-flex rounded-full bg-primary-700 px-5 py-2.5 font-semibold text-white"
      >
        {status === "confirmed" || status === "already" ? "Go to the homepage" : "Sign up again"}
      </Link>
    </Container>
  );
}

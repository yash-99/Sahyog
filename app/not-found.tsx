import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-accent-700">404</p>
      <h1 className="mt-2 text-3xl font-bold text-primary-900">Page not found</h1>
      <p className="mt-4 text-muted">
        The page you are looking for may have moved or is no longer available.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-primary-700 px-5 py-2.5 font-semibold text-white hover:bg-primary-800"
      >
        Go to the homepage
      </Link>
    </main>
  );
}

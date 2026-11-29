import Link from "next/link";

export default function Forbidden() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-accent-700">403</p>
      <h1 className="mt-2 text-3xl font-bold text-primary-900">You do not have access to this page</h1>
      <p className="mt-4 text-muted">
        Your role does not include this section. Ask a Super Admin if you need access.
      </p>
      <Link
        href="/admin"
        className="mt-8 rounded-full bg-primary-700 px-5 py-2.5 font-semibold text-white hover:bg-primary-800"
      >
        Back to dashboard
      </Link>
    </main>
  );
}

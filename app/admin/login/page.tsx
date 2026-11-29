import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getAdminUser()) redirect("/admin");
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/admin";
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 to-blush-50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="mb-8 flex items-center gap-3">
          <Image src="/images/org/brand/logo.png" alt="" width={56} height={47} />
          <div>
            <h1 className="text-xl font-bold text-primary-900">Admin sign in</h1>
            <p className="text-sm text-muted">Sahyog Vikas Foundation CMS</p>
          </div>
        </div>
        <LoginForm next={next} />
      </div>
    </main>
  );
}

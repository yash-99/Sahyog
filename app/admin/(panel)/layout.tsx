import type { Metadata } from "next";
import Link from "next/link";
import { Sidebar, type SidebarSection } from "@/components/admin/Sidebar";
import { resourceGroups, resources } from "@/admin/resources";
import { can, roleLabels } from "@/lib/rbac";
import { requireAdmin } from "@/lib/session";
import { signOut } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin | Sahyog Vikas Foundation" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireAdmin();

  // Sidebar filtered by the signed-in user's role (Prompt 2.3)
  const sections: SidebarSection[] = [{ title: "Overview", links: [{ href: "/admin", label: "Dashboard" }] }];
  for (const group of resourceGroups) {
    const links = resources
      .filter((r) => r.group === group && can(user, "read", r.rbac))
      .map((r) => ({ href: `/admin/content/${r.key}`, label: r.labelPlural }));
    if (group === "Homepage" && can(user, "read", "site"))
      links.unshift({ href: "/admin/homepage", label: "Section order" });
    if (group === "Site" && can(user, "read", "site")) {
      links.unshift({ href: "/admin/navigation", label: "Navigation & footer" });
      links.push({ href: "/admin/settings", label: "Organisation settings" });
    }
    if (group === "Media & resources" && can(user, "read", "content"))
      links.unshift({ href: "/admin/media", label: "Media library" });
    if (links.length) sections.push({ title: group, links });
  }
  const engagement = [
    can(user, "read", "submission") && { href: "/admin/submissions", label: "Form submissions" },
    can(user, "read", "subscriber") && { href: "/admin/subscribers", label: "Newsletter subscribers" },
  ].filter(Boolean) as { href: string; label: string }[];
  if (engagement.length) sections.push({ title: "Engagement", links: engagement });
  const system = [
    can(user, "read", "user") && { href: "/admin/users", label: "Users" },
    can(user, "read", "audit") && { href: "/admin/audit", label: "Audit log" },
  ].filter(Boolean) as { href: string; label: string }[];
  if (system.length) sections.push({ title: "System", links: system });

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <aside className="hidden w-64 shrink-0 flex-col bg-primary-900 p-4 text-white lg:flex">
        <Link href="/admin" className="mb-6 block px-3 text-lg font-bold">
          Sahyog CMS
        </Link>
        <div className="flex-1 overflow-y-auto">
          <Sidebar sections={sections} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
          <details className="lg:hidden">
            <summary className="cursor-pointer rounded-md px-2 py-1 text-sm font-semibold text-primary-900">
              Menu
            </summary>
            <div className="absolute left-0 z-50 mt-2 w-72 rounded-lg bg-primary-900 p-4 shadow-xl">
              <Sidebar sections={sections} />
            </div>
          </details>
          <Link href="/" className="text-sm font-medium text-primary-700 hover:underline" target="_blank">
            View website
            <span className="sr-only"> (opens in a new tab)</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-muted sm:inline">
              {user.name} · <span className="font-medium text-ink">{roleLabels[user.role]}</span>
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-full border border-gray-300 px-3 py-1.5 font-medium hover:bg-gray-100"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>
        <main id="admin-main" className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

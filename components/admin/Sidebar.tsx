"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface SidebarSection {
  title: string;
  links: { href: string; label: string }[];
}

export function Sidebar({ sections }: { sections: SidebarSection[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="space-y-6">
      {sections.map((s) => (
        <div key={s.title}>
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-primary-200">{s.title}</p>
          <ul className="mt-2 space-y-0.5">
            {s.links.map((l) => {
              const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className="block rounded-md px-3 py-1.5 text-sm text-primary-50 hover:bg-primary-800 aria-[current=page]:bg-primary-700 aria-[current=page]:font-semibold"
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

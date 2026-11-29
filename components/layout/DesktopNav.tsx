"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { NavItem } from "@/lib/types/content";

/** Desktop navigation using the disclosure pattern (button + list), keyboard and screen-reader friendly. */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Close any open menu after navigation (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(null);
  }

  useEffect(() => {
    function onPointer(e: PointerEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open !== null) {
        const btn = navRef.current?.querySelector<HTMLButtonElement>(`[data-nav-index="${open}"]`);
        setOpen(null);
        btn?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href?: string) =>
    !!href && (pathname === href || (href !== "/" && pathname.startsWith(href + "/")));

  return (
    <nav ref={navRef} aria-label="Main" className="hidden xl:block">
      <ul className="flex items-center">
        {items.map((item, i) => {
          if (!item.children?.length) {
            return (
              <li key={item.label}>
                <Link
                  href={item.href ?? "#"}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="whitespace-nowrap rounded-md px-2 py-2 text-sm font-medium text-ink hover:bg-primary-50 hover:text-primary-800 aria-[current=page]:text-primary-800 aria-[current=page]:underline"
                >
                  {item.label}
                </Link>
              </li>
            );
          }
          const expanded = open === i;
          const groupActive = item.children.some((c) => isActive(c.href));
          const panelId = `nav-panel-${i}`;
          return (
            <li
              key={item.label}
              className="relative"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node))
                  setOpen((cur) => (cur === i ? null : cur));
              }}
            >
              <button
                type="button"
                data-nav-index={i}
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? null : i)}
                className={`flex items-center gap-0.5 whitespace-nowrap rounded-md px-2 py-2 text-sm font-medium hover:bg-primary-50 hover:text-primary-800 ${
                  groupActive ? "text-primary-800" : "text-ink"
                }`}
              >
                {item.label}
                <Icon
                  name="chevronDown"
                  className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                />
              </button>
              <ul
                id={panelId}
                hidden={!expanded}
                className="absolute left-0 top-full z-50 mt-1 w-64 rounded-xl border border-gray-100 bg-white p-2 shadow-xl"
              >
                {item.children.map((child) => (
                  <li key={child.href}>
                    <Link
                      href={child.href ?? "#"}
                      aria-current={isActive(child.href) ? "page" : undefined}
                      className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-primary-50 hover:text-primary-800 aria-[current=page]:bg-primary-50 aria-[current=page]:font-semibold aria-[current=page]:text-primary-800"
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

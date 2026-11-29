"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { useFocusTrap } from "@/lib/hooks/useFocusTrap";
import type { LinkRef, NavItem } from "@/lib/types/content";

/**
 * Mobile navigation (Prompt 1.1): hamburger toggles a full-height panel.
 * Escape closes it, focus is trapped while open and returns to the toggle on close.
 * The panel is rendered into <body> with a portal: the sticky header uses backdrop-filter, which would otherwise
 * become the containing block for `position: fixed` and clip the panel to the header's height.
 */
export function MobileNav({ items, cta }: { items: NavItem[]; cta: LinkRef }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const close = useCallback(() => setOpen(false), []);

  useFocusTrap(panelRef, open, close, toggleRef);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-primary-900 hover:bg-primary-50"
      >
        <Icon name="menu" className="h-6 w-6" />
        <span className="sr-only">Open menu</span>
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60]">
            <div className="absolute inset-0 bg-black/40" aria-hidden="true" onClick={close} />
            <div
              ref={panelRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Main menu"
              className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                <span className="font-semibold text-primary-900">Menu</span>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md hover:bg-primary-50"
                >
                  <Icon name="close" className="h-6 w-6" />
                  <span className="sr-only">Close menu</span>
                </button>
              </div>
              <nav aria-label="Main" className="flex-1 px-2 py-3">
                <ul className="space-y-1">
                  {items.map((item) =>
                    item.children?.length ? (
                      <li key={item.label}>
                        <button
                          type="button"
                          aria-expanded={expanded === item.label}
                          aria-controls={`m-${item.label}`}
                          onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-base font-medium text-ink hover:bg-primary-50"
                        >
                          {item.label}
                          <Icon
                            name="chevronDown"
                            className={`h-5 w-5 transition-transform ${expanded === item.label ? "rotate-180" : ""}`}
                          />
                        </button>
                        <ul
                          id={`m-${item.label}`}
                          hidden={expanded !== item.label}
                          className="mb-2 ml-3 border-l border-primary-100 pl-2"
                        >
                          {item.children.map((child) => (
                            <li key={child.href}>
                              <Link
                                href={child.href ?? "#"}
                                aria-current={pathname === child.href ? "page" : undefined}
                                className="block rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-primary-50 aria-[current=page]:font-semibold aria-[current=page]:text-primary-800"
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ) : (
                      <li key={item.label}>
                        <Link
                          href={item.href ?? "#"}
                          aria-current={pathname === item.href ? "page" : undefined}
                          className="block rounded-lg px-3 py-3 text-base font-medium text-ink hover:bg-primary-50 aria-[current=page]:text-primary-800"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </nav>
              <div className="border-t border-gray-100 p-4">
                <Link
                  href={cta.href}
                  className="flex w-full items-center justify-center rounded-full bg-accent-400 px-5 py-3 font-semibold text-ink hover:bg-accent-300"
                >
                  {cta.label}
                </Link>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

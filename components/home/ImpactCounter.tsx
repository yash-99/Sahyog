"use client";

import { useEffect, useRef, useState } from "react";
import { formatDate, formatNumber } from "@/lib/format";
import type { Statistic } from "@/lib/types/content";

const DURATION_MS = 1600;

/**
 * Impact counter (FR-002). Counts up once when scrolled into view.
 * Users who prefer reduced motion see the final figures immediately.
 * The final values are in the server-rendered HTML, so they are visible without JavaScript.
 */
export function ImpactCounter({
  stats,
  title = "Our presence and reach",
}: {
  stats: Statistic[];
  title?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return; // already visible on load: show final values
    setProgress(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION_MS);
          setProgress(1 - Math.pow(1 - t, 3));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const latest = stats.reduce<string | null>(
    (acc, s) => (!acc || s.updatedAt > acc ? s.updatedAt : acc),
    null,
  );

  return (
    <section aria-labelledby="impact-heading" className="bg-primary-800 py-14 text-white">
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="impact-heading" className="text-center text-2xl font-bold sm:text-3xl">
          {title}
        </h2>
        <dl className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.key}
              className="flex flex-col-reverse rounded-2xl bg-primary-900/50 p-6 text-center ring-1 ring-primary-700"
            >
              <dt className="mt-2 text-sm font-medium text-primary-100">{s.label}</dt>
              <dd className="text-4xl font-extrabold text-accent-300 sm:text-5xl">
                <span aria-hidden="true">
                  {formatNumber(Math.round(s.value * progress))}
                  {s.suffix}
                </span>
                <span className="sr-only">
                  {formatNumber(s.value)}
                  {s.suffix === "+" ? " plus" : (s.suffix ?? "")}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        {latest && (
          <p className="mt-6 text-center text-sm text-primary-200">Figures updated on {formatDate(latest)}</p>
        )}
      </div>
    </section>
  );
}

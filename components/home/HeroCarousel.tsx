"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { HeroSlide } from "@/lib/types/content";

const INTERVAL_MS = 7000;

/**
 * Hero carousel (FR-001, Prompt 1.2).
 * - Autoplay pauses on hover and while focus is inside; explicit pause/play button.
 * - Autoplay is off when the user prefers reduced motion.
 * - Previous/next buttons and slide pickers; announces slide changes politely only when not autoplaying.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const regionRef = useRef<HTMLElement>(null);
  const count = slides.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);
  const autoplay = !paused && !hovered && !focused && !reducedMotion && count > 1;

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [autoplay, count]);

  if (count === 0) return null;

  return (
    <section
      ref={regionRef}
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative overflow-hidden bg-gradient-to-br from-blush-50 via-white to-primary-50"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false);
      }}
    >
      <div aria-live={autoplay ? "off" : "polite"} className="relative">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            hidden={i !== index}
            className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-20 pt-8 sm:px-6 md:grid-cols-2 md:gap-12 md:py-16 lg:px-8"
          >
            <div className="order-2 md:order-1">
              <h2 className="text-3xl font-extrabold tracking-tight text-primary-900 sm:text-4xl lg:text-5xl">
                {slide.headline}
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-8 text-muted">{slide.subtext}</p>
              <Link
                href={slide.cta.href}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary-700 px-6 py-3 font-semibold text-white shadow hover:bg-primary-800"
              >
                {slide.cta.label}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative order-1 aspect-[4/3] overflow-hidden rounded-3xl shadow-xl ring-8 ring-white md:order-2">
              <Image
                src={slide.image.src}
                alt={slide.image.alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
                priority={i === 0}
                loading={i === 0 ? undefined : "lazy"}
              />
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-4 mx-auto flex max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary-900 shadow hover:bg-primary-50"
          >
            <Icon name="chevronLeft" />
            <span className="sr-only">Previous slide</span>
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary-900 shadow hover:bg-primary-50"
          >
            <Icon name="chevronRight" />
            <span className="sr-only">Next slide</span>
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary-900 shadow hover:bg-primary-50"
          >
            <Icon name={paused ? "play" : "pause"} />
            <span className="sr-only">{paused ? "Play slideshow" : "Pause slideshow"}</span>
          </button>
          <ul className="ml-2 flex gap-1" aria-label="Choose slide">
            {slides.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? "true" : undefined}
                  className="group inline-flex h-6 min-w-6 items-center justify-center"
                >
                  <span
                    aria-hidden="true"
                    className={`block h-3 rounded-full transition-all ${i === index ? "w-8 bg-primary-700" : "w-3 bg-primary-200 group-hover:bg-primary-400"}`}
                  />
                  <span className="sr-only">
                    Slide {i + 1}: {s.headline}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

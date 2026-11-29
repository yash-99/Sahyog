"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { buildEmbed, parseVideoUrl, type VideoProvider } from "@/lib/video";
import { hasConsent, readConsent, writeConsent } from "@/lib/consent";

/**
 * Click-to-play video (FR-044). No request is made to YouTube/Vimeo until the visitor clicks play:
 * a local poster image is shown first. Privacy: third-party players may set cookies once loaded,
 * so the click is the visitor's explicit choice (see cookie policy, FR-093).
 */
export function VideoEmbed({
  url,
  provider,
  videoId,
  title,
  poster,
  className = "",
}: {
  url?: string;
  provider?: VideoProvider;
  videoId?: string;
  title: string;
  poster?: { src: string; alt: string };
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [asking, setAsking] = useState(false);
  const video = url ? parseVideoUrl(url) : provider && videoId ? buildEmbed(provider, videoId) : null;

  if (!video) {
    return (
      <p className={`rounded-xl bg-gray-100 p-6 text-sm text-muted ${className}`}>
        This video is not available.
      </p>
    );
  }

  return (
    <div className={`relative aspect-video overflow-hidden rounded-2xl bg-primary-900 ${className}`}>
      {asking && !playing ? (
        <div
          role="group"
          aria-label="Video consent"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-primary-900/95 p-6 text-center text-white"
        >
          <p className="max-w-md text-sm">
            This video is hosted on {video.provider === "YOUTUBE" ? "YouTube" : "Vimeo"}, which may set
            cookies once it loads.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary-900"
            >
              Play this video
            </button>
            <button
              type="button"
              onClick={() => {
                writeConsent({ analytics: readConsent()?.analytics ?? false, embeds: true });
                setPlaying(true);
              }}
              className="rounded-full border border-white px-4 py-2 text-sm font-semibold"
            >
              Always allow videos
            </button>
          </div>
        </div>
      ) : playing ? (
        <iframe
          src={video.embedUrl}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => (hasConsent("embeds") ? setPlaying(true) : setAsking(true))}
          className="group absolute inset-0 flex h-full w-full items-center justify-center"
          data-testid="video-play"
        >
          {poster && (
            <Image
              src={poster.src}
              alt=""
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover opacity-80"
            />
          )}
          <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-primary-800 shadow-lg transition group-hover:scale-110">
            <Icon name="play" className="h-7 w-7" />
          </span>
          <span className="sr-only">
            Play video: {title} (loads from {video.provider === "YOUTUBE" ? "YouTube" : "Vimeo"})
          </span>
          <span
            className="absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1 text-xs text-white"
            aria-hidden="true"
          >
            Plays from {video.provider === "YOUTUBE" ? "YouTube" : "Vimeo"}
          </span>
        </button>
      )}
    </div>
  );
}

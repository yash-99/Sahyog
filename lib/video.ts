/**
 * Video embed helpers (FR-044). Only YouTube and Vimeo are allowed (allowlist).
 * Embeds use privacy-friendly hosts (youtube-nocookie.com, Vimeo with dnt=1).
 */
export type VideoProvider = "YOUTUBE" | "VIMEO";

export interface ParsedVideo {
  provider: VideoProvider;
  id: string;
  embedUrl: string;
  watchUrl: string;
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;

export function buildEmbed(provider: VideoProvider, id: string): ParsedVideo | null {
  if (provider === "YOUTUBE" && YT_ID.test(id)) {
    return {
      provider,
      id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
    };
  }
  if (provider === "VIMEO" && VIMEO_ID.test(id)) {
    return {
      provider,
      id,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`,
      watchUrl: `https://vimeo.com/${id}`,
    };
  }
  return null;
}

/** Parses a YouTube or Vimeo URL. Returns null for any other host (allowlist). */
export function parseVideoUrl(input: string | null | undefined): ParsedVideo | null {
  if (!input) return null;
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const id =
      url.pathname.startsWith("/embed/") || url.pathname.startsWith("/shorts/")
        ? url.pathname.split("/")[2]
        : url.searchParams.get("v");
    return id ? buildEmbed("YOUTUBE", id) : null;
  }
  if (host === "youtu.be") return buildEmbed("YOUTUBE", url.pathname.slice(1));
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname.split("/").filter(Boolean).pop() ?? "";
    return buildEmbed("VIMEO", id);
  }
  return null;
}

export const ALLOWED_EMBED_ORIGINS = ["https://www.youtube-nocookie.com", "https://player.vimeo.com"];

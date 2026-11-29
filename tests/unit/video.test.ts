import { describe, expect, it } from "vitest";
import { parseVideoUrl } from "@/lib/video";

describe("video embed allowlist (FR-044)", () => {
  it("parses YouTube and Vimeo URLs into privacy-friendly embeds", () => {
    expect(parseVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")?.embedUrl).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
    );
    expect(parseVideoUrl("https://youtu.be/dQw4w9WgXcQ")?.id).toBe("dQw4w9WgXcQ");
    expect(parseVideoUrl("https://vimeo.com/123456789")?.embedUrl).toContain(
      "player.vimeo.com/video/123456789",
    );
  });
  it("rejects other hosts, http, and malformed IDs", () => {
    expect(parseVideoUrl("https://evil.example/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseVideoUrl("http://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseVideoUrl("https://www.youtube.com/watch?v=<script>")).toBeNull();
    expect(parseVideoUrl("not a url")).toBeNull();
  });
});

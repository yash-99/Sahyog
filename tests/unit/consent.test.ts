import { describe, expect, it } from "vitest";
import { parseConsent, serializeConsent } from "@/lib/consent";
import { shouldLoadAnalytics } from "@/components/consent/AnalyticsLoader";

describe("cookie consent (FR-093)", () => {
  it("round-trips the stored choice", () => {
    const c = parseConsent(serializeConsent({ analytics: true, embeds: false }));
    expect(c).toMatchObject({ v: 1, analytics: true, embeds: false });
  });
  it("ignores malformed or old-version cookies (the banner shows again)", () => {
    expect(parseConsent("garbage")).toBeNull();
    expect(
      parseConsent(encodeURIComponent(JSON.stringify({ v: 0, analytics: true, embeds: true }))),
    ).toBeNull();
    expect(parseConsent(undefined)).toBeNull();
  });
  it("loads analytics only with consent and a valid measurement ID", () => {
    expect(shouldLoadAnalytics(false, "G-ABC1234")).toBe(false);
    expect(shouldLoadAnalytics(true, undefined)).toBe(false);
    expect(shouldLoadAnalytics(true, "not-an-id")).toBe(false);
    expect(shouldLoadAnalytics(true, "G-ABC1234")).toBe(true);
  });
});

import { contrastRatio, readableTextOn } from "@/lib/color";
describe("colour contrast helper (WCAG 1.4.3)", () => {
  it("matches known ratios", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 0);
    expect(contrastRatio("#ffffff", "#00703a")).toBeGreaterThan(4.5); // primary button
  });
  it("chooses dark text on light SDG colours and white on dark ones", () => {
    expect(readableTextOn("#FCC30B")).toBe("#1f2937");
    expect(readableTextOn("#C5192D")).toBe("#ffffff");
  });
});

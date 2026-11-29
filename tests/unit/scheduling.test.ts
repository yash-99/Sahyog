import { describe, expect, it } from "vitest";
import {
  campaignPhase,
  isPubliclyVisible,
  istEndOfDay,
  istLocalToDate,
  istStartOfDay,
  toIstYmd,
} from "@/lib/scheduling";

describe("campaign date boundaries in Asia/Kolkata (Prompt 3.2)", () => {
  const c = { startDate: istStartOfDay("2026-12-01"), endDate: istEndOfDay("2026-12-31") };

  it("is upcoming one millisecond before 00:00 IST on the start date", () => {
    expect(campaignPhase(c, new Date(c.startDate.getTime() - 1))).toBe("upcoming");
    expect(campaignPhase(c, c.startDate)).toBe("active");
  });

  it("is still active at 23:59:59.999 IST on the end date and ended right after", () => {
    expect(campaignPhase(c, c.endDate)).toBe("active");
    expect(campaignPhase(c, new Date(c.endDate.getTime() + 1))).toBe("ended");
  });

  it("converts between IST and UTC", () => {
    expect(istStartOfDay("2026-12-01").toISOString()).toBe("2026-11-30T18:30:00.000Z");
    expect(toIstYmd(new Date("2026-11-30T18:30:00.000Z"))).toBe("2026-12-01");
    expect(istLocalToDate("2026-12-01T09:15").toISOString()).toBe("2026-12-01T03:45:00.000Z");
  });
});

describe("public visibility rules (Prompt 3.1)", () => {
  const now = new Date("2026-12-10T00:00:00Z");
  it("hides drafts and archived content", () => {
    expect(isPubliclyVisible({ status: "DRAFT", publishedAt: now }, now)).toBe(false);
    expect(isPubliclyVisible({ status: "ARCHIVED", publishedAt: now }, now)).toBe(false);
  });
  it("shows published content and scheduled content once its time has passed", () => {
    expect(isPubliclyVisible({ status: "PUBLISHED", publishedAt: new Date(now.getTime() - 1) }, now)).toBe(
      true,
    );
    expect(
      isPubliclyVisible({ status: "SCHEDULED", publishedAt: new Date(now.getTime() + 60000) }, now),
    ).toBe(false);
    expect(
      isPubliclyVisible({ status: "SCHEDULED", publishedAt: new Date(now.getTime() - 60000) }, now),
    ).toBe(true);
  });
});

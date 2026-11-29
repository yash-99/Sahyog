import { describe, expect, it } from "vitest";
import { formatDate, formatINR, formatIndianShort, formatNumber } from "@/lib/format";

describe("Indian number formatting (BRD 10.9)", () => {
  it("groups digits in lakh/crore style", () => {
    expect(formatNumber(123456789)).toBe("12,34,56,789");
  });
  it("formats rupees without decimals", () => {
    expect(formatINR(150000)).toBe("₹1,50,000");
  });
  it("uses lakh and crore words for short notation", () => {
    expect(formatIndianShort(250000)).toBe("2.5 lakh");
    expect(formatIndianShort(31000000)).toBe("3.1 crore");
    expect(formatIndianShort(2000)).toBe("2,000");
  });
  it("formats dates in Asia/Kolkata", () => {
    // 2026-11-28T20:00Z is 29 Nov 01:30 IST
    expect(formatDate(new Date("2026-11-28T20:00:00Z"))).toBe("29 Nov 2026");
  });
});

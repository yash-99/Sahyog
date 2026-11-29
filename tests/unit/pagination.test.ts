import { describe, expect, it } from "vitest";
import { paginate } from "@/lib/pagination";

describe("pagination boundaries (Prompt 5.1)", () => {
  it("12 items fit on one page; 13 need two", () => {
    expect(paginate(1, 12).pageCount).toBe(1);
    expect(paginate(1, 13).pageCount).toBe(2);
    expect(paginate(2, 13)).toMatchObject({ page: 2, skip: 12, take: 12 });
  });
  it("clamps pages beyond the end to the last page", () => {
    expect(paginate(99, 25).page).toBe(3);
  });
  it("treats invalid, zero and negative pages as page 1", () => {
    for (const v of [undefined, "abc", 0, -3, "1.9e999", null]) expect(paginate(v, 30).page).toBe(1);
    expect(paginate("2.7", 30).page).toBe(2);
  });
  it("empty lists still have one (empty) page", () => {
    expect(paginate(1, 0)).toMatchObject({ page: 1, pageCount: 1, skip: 0 });
  });
});

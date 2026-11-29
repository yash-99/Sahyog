import { describe, expect, it } from "vitest";
import { canNestUnder, moveItem } from "@/lib/ordering";

const items = [
  { id: "a", displayOrder: 0 },
  { id: "b", displayOrder: 1 },
  { id: "c", displayOrder: 2 },
];

describe("navigation ordering (FR-108)", () => {
  it("moves an item up", () => {
    expect(moveItem(items, "c", "up")).toEqual([
      { id: "a", displayOrder: 0 },
      { id: "c", displayOrder: 1 },
      { id: "b", displayOrder: 2 },
    ]);
  });
  it("moves an item down", () => {
    expect(moveItem(items, "a", "down").map((x) => x.id)).toEqual(["b", "a", "c"]);
  });
  it("is a no-op at the edges and normalises gaps", () => {
    expect(
      moveItem(
        [
          { id: "a", displayOrder: 5 },
          { id: "b", displayOrder: 9 },
        ],
        "a",
        "up",
      ),
    ).toEqual([
      { id: "a", displayOrder: 0 },
      { id: "b", displayOrder: 1 },
    ]);
  });
  it("allows only one level of nesting", () => {
    expect(canNestUnder(null)).toBe(true);
    expect(canNestUnder({ parentId: null })).toBe(true);
    expect(canNestUnder({ parentId: "x" })).toBe(false);
  });
});

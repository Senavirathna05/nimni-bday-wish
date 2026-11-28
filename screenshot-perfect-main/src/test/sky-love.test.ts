import { describe, expect, it } from "vitest";
import { discoverLoveStar, loveConstellationComplete } from "@/lib/sky-love";

describe("Five love stars", () => {
  it("counts each of the five stars only once", () => {
    expect(discoverLoveStar([0, 1], 1)).toEqual([0, 1]);
    expect(discoverLoveStar([0, 1], 4)).toEqual([0, 1, 4]);
    expect(discoverLoveStar([0], 5)).toEqual([0]);
  });
  it("connects the heart only after discovering all five unique stars", () => {
    expect(loveConstellationComplete([0, 1, 2, 3])).toBe(false);
    expect(loveConstellationComplete([0, 1, 2, 3, 3])).toBe(false);
    expect(loveConstellationComplete([4, 2, 0, 3, 1])).toBe(true);
  });
});
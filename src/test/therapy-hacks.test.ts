import { describe, expect, it } from "vitest";
import { getRecommendedHacks, THERAPY_HACKS } from "../lib/therapy-hacks";

describe("getRecommendedHacks", () => {
  it("always returns at least one general breathing tip", () => {
    const hacks = getRecommendedHacks({});
    expect(hacks.length).toBeGreaterThanOrEqual(1);
    expect(hacks.some((hack) => hack.id === "bong-bong-hoi-tho")).toBe(true);
  });

  it("puts a tone-matched tip first for the Ngã tone", () => {
    const hacks = getRecommendedHacks({ tone: "Ngã" });
    expect(hacks[0]?.id).toBe("vo-nhip-thanh-nga");
  });

  it("recommends consonant tips from the lesson's articulation key", () => {
    const hacks = getRecommendedHacks({ lessonId: "phu-am-l-n" });
    const ids = hacks.map((hack) => hack.id);
    expect(ids).toContain("banh-vom-tren-am-l");
    expect(ids).toContain("bit-mui-l-n");
  });

  it("derives the tone from the word when no tone is given", () => {
    const hacks = getRecommendedHacks({ word: "MẸ" });
    expect(hacks.some((hack) => hack.id === "dam-chan-thanh-nang")).toBe(true);
  });

  it("gives every hack a 15-second duration and non-empty steps", () => {
    for (const hack of THERAPY_HACKS) {
      expect(hack.durationSec).toBe(15);
      expect(hack.steps).not.toBe("");
      expect(hack.title).not.toBe("");
    }
  });
});

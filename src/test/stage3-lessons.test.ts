import { describe, expect, it } from "vitest";
import { ALL_LESSONS, STAGES, type ArticulationKey } from "../lib/lessons";

const VALID_KEYS: ArticulationKey[] = ["L-N", "S-X", "CH-TR", "D-GI-R"];

describe("stage 3 — easily confused consonants", () => {
  const stage3 = STAGES.find((stage) => stage.number === 3);

  it("now ships real lessons instead of coming-soon", () => {
    expect(stage3).toBeDefined();
    expect(stage3?.lessons.length).toBe(4);
  });

  it("gives each lesson a valid articulation key and 3–4 words with emoji", () => {
    for (const lesson of stage3?.lessons ?? []) {
      expect(lesson.articulationKey).toBeDefined();
      expect(VALID_KEYS).toContain(lesson.articulationKey as ArticulationKey);
      expect(lesson.words.length).toBeGreaterThanOrEqual(3);
      expect(lesson.words.length).toBeLessThanOrEqual(4);
      expect(lesson.tip).not.toBe("");
      for (const word of lesson.words) expect(word.emoji).not.toBe("");
    }
  });

  it("covers all four consonant groups exactly once", () => {
    const keys = (stage3?.lessons ?? []).map((lesson) => lesson.articulationKey);
    expect(new Set(keys)).toEqual(new Set(VALID_KEYS));
  });

  it("only stage 3 lessons carry an articulation key", () => {
    for (const lesson of ALL_LESSONS) {
      if (lesson.stage === 3) expect(lesson.articulationKey).toBeDefined();
      else expect(lesson.articulationKey).toBeUndefined();
    }
  });
});

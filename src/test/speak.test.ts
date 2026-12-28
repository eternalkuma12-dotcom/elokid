import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { syllableSteps } from "../lib/danh-van";
import { ALL_LESSONS } from "../lib/lessons";
import { clipUrl, speakVietnamese } from "../lib/speak";

describe("clipUrl", () => {
  it("gives words that differ only by marks different files", () => {
    expect(["CÁ", "ca", "đu", "bơ", "bò", "ngựa"].map(clipUrl)).toEqual(
      ["ca1", "ca", "d9u", "bo7", "bo2", "ngu75a"].map((name) => `/audio/${name}.mp3`),
    );
  });
  it("has a recording for every word and every đánh vần part", () => {
    const words = ALL_LESSONS.flatMap((lesson) => lesson.words.map((word) => word.text));
    const sounds = words.flatMap((word) => [word, ...syllableSteps(word).map((s) => s.say)]);
    expect(sounds.filter((sound) => !existsSync(`public${clipUrl(sound)}`))).toEqual([]);
  });
});

describe("speakVietnamese", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  it("never falls back to an English voice", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new Error("offline"));
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", { getVoices: () => [{ lang: "en-US" }], speak });
    expect(await speakVietnamese("cá")).toBe(false);
    expect(speak).not.toHaveBeenCalled();
  });
});

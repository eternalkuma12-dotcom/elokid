import { afterEach, describe, expect, it } from "vitest";
import {
  addSnippet,
  applyReview,
  createSnippetMeta,
  filterSnippets,
  latestReviewedSnippet,
  loadSnippets,
  sampleSnippets,
  saveReview,
  snippetMetaSchema,
  SOURCE_LABEL,
} from "../lib/snippets";

afterEach(() => window.localStorage.clear());

describe("snippet metadata", () => {
  it("creates valid pending metadata that matches the schema", () => {
    const meta = createSnippetMeta({
      word: "CÁ",
      tone: "Sắc",
      lessonId: "thanh-sac",
      kind: "audio",
      durationMs: 6000,
    });
    expect(() => snippetMetaSchema.parse(meta)).not.toThrow();
    expect(meta.status).toBe("pending");
    expect(meta.review).toBeNull();
    expect(meta.source).toBe("that");
  });

  it("marks a clip reviewed with the teacher's feedback", () => {
    const meta = createSnippetMeta({
      word: "LÁ",
      tone: "Sắc",
      lessonId: "phu-am-l-n",
      kind: "video",
      durationMs: 7000,
    });
    const reviewed = applyReview(meta, {
      level: "Tốt",
      note: "Bé nói rõ rồi!",
      hackIds: ["banh-vom-tren-am-l"],
    });
    expect(reviewed.status).toBe("reviewed");
    expect(reviewed.review?.level).toBe("Tốt");
    expect(reviewed.review?.hackIds).toContain("banh-vom-tren-am-l");
    expect(reviewed.review?.reviewedAt).toBeTruthy();
  });

  it("labels sample clips as illustrative content", () => {
    const samples = sampleSnippets();
    expect(samples.length).toBeGreaterThanOrEqual(2);
    expect(samples.every((clip) => clip.source === "mau")).toBe(true);
    expect(SOURCE_LABEL.mau).toBe("Nội dung minh họa");
  });

  it("filters by review status", () => {
    const pending = createSnippetMeta({
      word: "SÓC",
      tone: "Sắc",
      lessonId: "phu-am-s-x",
      kind: "audio",
      durationMs: 5000,
    });
    const reviewed = applyReview(
      createSnippetMeta({
        word: "XE",
        tone: "Ngang",
        lessonId: "phu-am-s-x",
        kind: "audio",
        durationMs: 5000,
      }),
      { level: "Đạt", note: "", hackIds: [] },
    );
    const all = [pending, reviewed];
    expect(filterSnippets(all, "pending")).toEqual([pending]);
    expect(filterSnippets(all, "reviewed")).toEqual([reviewed]);
    expect(filterSnippets(all, "all")).toHaveLength(2);
  });
});

describe("snippet store", () => {
  it("adds and loads metadata, newest first", () => {
    addSnippet(
      createSnippetMeta({
        id: "a",
        word: "CÁ",
        tone: "Sắc",
        lessonId: "thanh-sac",
        kind: "audio",
        durationMs: 1000,
      }),
    );
    addSnippet(
      createSnippetMeta({
        id: "b",
        word: "BÀ",
        tone: "Huyền",
        lessonId: "nguyen-am-a",
        kind: "audio",
        durationMs: 1000,
      }),
    );
    expect(loadSnippets().map((clip) => clip.id)).toEqual(["b", "a"]);
  });

  it("saves a review and surfaces the latest reviewed clip", () => {
    addSnippet(
      createSnippetMeta({
        id: "a",
        word: "CÁ",
        tone: "Sắc",
        lessonId: "thanh-sac",
        kind: "audio",
        durationMs: 1000,
      }),
    );
    saveReview("a", { level: "Đạt", note: "Tốt hơn rồi", hackIds: [] });
    const stored = loadSnippets().find((clip) => clip.id === "a");
    expect(stored?.status).toBe("reviewed");
    expect(latestReviewedSnippet(loadSnippets())?.id).toBe("a");
  });
});

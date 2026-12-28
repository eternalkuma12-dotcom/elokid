import { describe, expect, it } from "vitest";
import { findLesson, STAGES, toneOf, type Lesson } from "../lib/lessons";
import {
  EMPTY_LESSON_PROGRESS,
  isStageLocked,
  markWordCorrect,
  summarizeLesson,
  summarizeStage,
  wordId,
  type LessonProgress,
} from "../lib/lesson-progress";

function lessonOf(id: string): Lesson {
  const lesson = findLesson(id);
  if (!lesson) throw new Error(`missing lesson ${id}`);
  return lesson;
}

function sayWords(progress: LessonProgress, lesson: Lesson, count: number): LessonProgress {
  return lesson.words
    .slice(0, count)
    .reduce((result, word) => markWordCorrect(result, wordId(lesson, word)), progress);
}

function stage(number: 1 | 2 | 3) {
  const found = STAGES.find((item) => item.number === number);
  if (!found) throw new Error(`missing stage ${number}`);
  return found;
}

describe("word bank", () => {
  it.each([
    ["nguyen-am-a", ["CÁ", "BÀ", "GÀ", "NHÀ"]],
    ["nguyen-am-o", ["BÒ", "THỎ", "CHÓ", "BÓNG"]],
    ["nguyen-am-u", ["TỦ", "ĐU", "CÚ", "MŨ"]],
    ["nguyen-am-i", ["BI", "VỊT", "KHỈ", "CHIM"]],
    ["nguyen-am-e", ["BÉ", "MẸ", "XE", "MÈO"]],
  ])("teaches the requested words for %s", (id, words) => {
    expect(lessonOf(id).words.map((word) => word.text)).toEqual(words);
  });

  it("gives every lesson 3 to 4 words with an emoji and a mouth tip", () => {
    for (const lesson of STAGES.flatMap((item) => item.lessons)) {
      expect(lesson.words.length).toBeGreaterThanOrEqual(3);
      expect(lesson.words.length).toBeLessThanOrEqual(4);
      expect(lesson.tip).not.toBe("");
      for (const word of lesson.words) expect(word.emoji).not.toBe("");
    }
  });

  it("reads each word's tone from its tone mark", () => {
    expect(toneOf("CÁ")).toBe("Sắc");
    expect(toneOf("BÀ")).toBe("Huyền");
    expect(toneOf("THỎ")).toBe("Hỏi");
    expect(toneOf("MŨ")).toBe("Ngã");
    expect(toneOf("VỊT")).toBe("Nặng");
    expect(toneOf("TRĂNG")).toBe("Ngang");
  });

  it("puts words of the matching tone in each tone lesson", () => {
    const expected = {
      "thanh-ngang": "Ngang",
      "thanh-huyen": "Huyền",
      "thanh-sac": "Sắc",
      "thanh-hoi": "Hỏi",
      "thanh-nga": "Ngã",
      "thanh-nang": "Nặng",
    };
    for (const [id, tone] of Object.entries(expected)) {
      for (const word of lessonOf(id).words) expect(toneOf(word.text)).toBe(tone);
    }
  });
});

describe("lesson progress", () => {
  const lessonA = lessonOf("nguyen-am-a");

  it("completes a lesson with 3 stars only when every word was said correctly", () => {
    expect(summarizeLesson(lessonA, EMPTY_LESSON_PROGRESS)).toMatchObject({
      done: 0,
      completed: false,
      stars: 0,
    });
    expect(summarizeLesson(lessonA, sayWords(EMPTY_LESSON_PROGRESS, lessonA, 1))).toMatchObject({
      done: 1,
      completed: false,
      stars: 1,
    });
    expect(summarizeLesson(lessonA, sayWords(EMPTY_LESSON_PROGRESS, lessonA, 2))).toMatchObject({
      done: 2,
      completed: false,
      stars: 2,
    });
    expect(summarizeLesson(lessonA, sayWords(EMPTY_LESSON_PROGRESS, lessonA, 4))).toMatchObject({
      done: 4,
      completed: true,
      stars: 3,
    });
  });

  it("does not count the same word twice", () => {
    const once = sayWords(EMPTY_LESSON_PROGRESS, lessonA, 1);
    expect(sayWords(once, lessonA, 1).correct).toHaveLength(1);
  });

  it("makes stage progress follow the number of completed lessons", () => {
    const stageTwo = stage(2);
    expect(summarizeStage(stageTwo, EMPTY_LESSON_PROGRESS)).toMatchObject({
      completedLessons: 0,
      totalLessons: 6,
      percent: 0,
    });
    const three = stageTwo.lessons
      .slice(0, 3)
      .reduce(
        (result, lesson) => sayWords(result, lesson, lesson.words.length),
        EMPTY_LESSON_PROGRESS,
      );
    expect(summarizeStage(stageTwo, three)).toMatchObject({
      completedLessons: 3,
      percent: 50,
      completed: false,
    });
  });

  it("keeps stage 3 locked until every stage 2 lesson is completed", () => {
    const stageTwo = stage(2);
    const allButOne = stageTwo.lessons
      .slice(1)
      .reduce(
        (result, lesson) => sayWords(result, lesson, lesson.words.length),
        EMPTY_LESSON_PROGRESS,
      );
    expect(isStageLocked(1, EMPTY_LESSON_PROGRESS)).toBe(false);
    expect(isStageLocked(2, EMPTY_LESSON_PROGRESS)).toBe(false);
    expect(isStageLocked(3, EMPTY_LESSON_PROGRESS)).toBe(true);
    expect(isStageLocked(3, allButOne)).toBe(true);
    const first = stageTwo.lessons[0];
    if (!first) throw new Error("stage 2 has no lessons");
    expect(isStageLocked(3, sayWords(allButOne, first, first.words.length))).toBe(false);
  });
});

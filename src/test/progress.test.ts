import { afterEach, describe, expect, it } from "vitest";
import {
  addPractice,
  clearProgress,
  createEmptyProgress,
  createSampleProgress,
  loadProgress,
  recordPractice,
  summarizeProgress,
} from "../lib/progress";
import { loadLessonProgress, summarizeLesson } from "../lib/lesson-progress";
import { findLesson } from "../lib/lessons";
const NOW = new Date(2026, 10, 29, 20, 48);
afterEach(() => window.localStorage.clear());
describe("real practice progress", () => {
  it("starts every report metric at zero without sample data", () => {
    const result = loadProgress(NOW);
    expect(result.totalAttempts).toBe(0);
    expect(result.average).toBe(0);
    expect(result.totalSeconds).toBe(0);
    expect(result.streak).toBe(0);
    expect(result.todayLog).toEqual([]);
    expect(result.weekScores.every((day) => day.score === 0 && day.practices === 0)).toBe(true);
    expect(result.tones.every((tone) => tone.accuracy === 0)).toBe(true);
  });
  it("calculates accuracy from correct and incorrect attempts and measured time", () => {
    let data = addPractice(
      createEmptyProgress(NOW),
      { word: "CÁ", tone: "Sắc", correct: true, seconds: 12 },
      NOW,
    );
    data = addPractice(data, { word: "LÁ", tone: "Sắc", correct: false, seconds: 8 }, NOW);
    expect(data.average).toBe(50);
    expect(data.weekScores.at(-1)).toMatchObject({ score: 50, practices: 2 });
    expect(data.tones.find((tone) => tone.name === "Sắc")?.accuracy).toBe(50);
    expect(data.totalSeconds).toBe(20);
    expect(data.todayLog.map((entry) => entry.word)).toEqual(["CÁ"]);
    expect(data.streak).toBe(1);
  });
  it("records a simulated success in both reports and lesson stars and survives reload", () => {
    recordPractice(
      { word: "CÁ", tone: "Sắc", correct: true, seconds: 0, lessonWordId: "nguyen-am-a:CÁ" },
      NOW,
    );
    const lesson = findLesson("nguyen-am-a");
    if (!lesson) throw new Error("Missing A lesson");
    expect(summarizeLesson(lesson, loadLessonProgress())).toMatchObject({ done: 1, stars: 1 });
    expect(loadProgress(NOW)).toMatchObject({ totalAttempts: 1, average: 100, totalSeconds: 0 });
    expect(loadProgress(NOW).todayLog[0]?.word).toBe("CÁ");
  });
  it("sample preview does not overwrite real data", () => {
    recordPractice({ word: "BÀ", tone: "Huyền", correct: true }, NOW);
    expect(createSampleProgress(NOW).totalAttempts).toBeGreaterThan(1);
    expect(loadProgress(NOW).totalAttempts).toBe(1);
  });
  it("clears report and lesson progress together without restoring legacy samples", () => {
    recordPractice({ word: "CÁ", tone: "Sắc", correct: true, lessonWordId: "nguyen-am-a:CÁ" }, NOW);
    window.localStorage.setItem("elokid.progress.v1", "{}");
    clearProgress(NOW);
    expect(loadProgress(NOW).totalAttempts).toBe(0);
    expect(loadLessonProgress().correct).toEqual([]);
  });
  it("rolls the daily log and seven day chart while retaining lifetime attempts", () => {
    const data = addPractice(
      createEmptyProgress(NOW),
      { word: "CÁ", tone: "Sắc", correct: true },
      NOW,
    );
    const nextDay = summarizeProgress(data.attempts, new Date(2026, 10, 30, 12));
    expect(nextDay.todayLog).toEqual([]);
    expect(nextDay.weekScores.at(-1)?.practices).toBe(0);
    expect(nextDay.totalAttempts).toBe(1);
    expect(nextDay.streak).toBe(1);
  });
});

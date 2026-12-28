import { z } from "zod";
import { LESSON_PROGRESS_STORAGE_KEY, recordWordCorrect } from "./lesson-progress";

export const PROGRESS_STORAGE_KEY = "elokid.progress.v2";
export const PROGRESS_CHANGED_EVENT = "elokid-progress-changed";
const toneNameSchema = z.enum(["Ngang", "Huyền", "Sắc", "Hỏi", "Ngã", "Nặng"]);
export type ToneName = z.infer<typeof toneNameSchema>;
const attemptSchema = z.object({
  id: z.string(),
  word: z.string(),
  tone: toneNameSchema,
  correct: z.boolean(),
  dateKey: z.string(),
  time: z.string(),
  seconds: z.number().nonnegative(),
});
export type PracticeAttempt = z.infer<typeof attemptSchema>;
export type DayProgress = {
  day: string;
  date: string;
  dateKey: string;
  score: number;
  practices: number;
};
export type ToneProgress = { name: ToneName; example: string; accuracy: number; attempts: number };
export type PracticeLogEntry = PracticeAttempt;
export type ProgressData = {
  attempts: PracticeAttempt[];
  weekScores: DayProgress[];
  tones: ToneProgress[];
  todayLog: PracticeLogEntry[];
  logDateKey: string;
  hasRealData: boolean;
  average: number;
  totalAttempts: number;
  totalSeconds: number;
  streak: number;
};
const TONES: ToneName[] = ["Ngang", "Huyền", "Sắc", "Hỏi", "Ngã", "Nặng"];
const EXAMPLES = ["a", "à", "á", "ả", "ã", "ạ"];
const DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function offset(now: Date, days: number) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12);
}
function accuracy(attempts: PracticeAttempt[]) {
  return attempts.length
    ? Math.round((attempts.filter((a) => a.correct).length / attempts.length) * 100)
    : 0;
}
export function summarizeProgress(attempts: PracticeAttempt[], now: Date): ProgressData {
  const todayKey = dateKey(now);
  const weekScores = Array.from({ length: 7 }, (_, i) => {
    const date = offset(now, i - 6);
    const key = dateKey(date);
    const daily = attempts.filter((a) => a.dateKey === key);
    return {
      day: i === 6 ? "Hôm nay" : (DAYS[date.getDay()] ?? ""),
      date: `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`,
      dateKey: key,
      score: accuracy(daily),
      practices: daily.length,
    };
  });
  const practicedDays = new Set(attempts.map((a) => a.dateKey));
  let streak = 0;
  let back = practicedDays.has(todayKey) ? 0 : 1;
  while (practicedDays.has(dateKey(offset(now, -back)))) {
    streak++;
    back++;
  }
  return {
    attempts,
    weekScores,
    logDateKey: todayKey,
    hasRealData: attempts.length > 0,
    todayLog: attempts
      .filter((a) => a.correct && a.dateKey === todayKey)
      .slice()
      .reverse(),
    tones: TONES.map((name, i) => {
      const matching = attempts.filter((a) => a.tone === name);
      return {
        name,
        example: EXAMPLES[i] ?? "",
        accuracy: accuracy(matching),
        attempts: matching.length,
      };
    }),
    average: accuracy(attempts),
    totalAttempts: attempts.length,
    totalSeconds: attempts.reduce((sum, a) => sum + a.seconds, 0),
    streak,
  };
}
export function createEmptyProgress(now: Date): ProgressData {
  return summarizeProgress([], now);
}
export function createSampleProgress(now: Date): ProgressData {
  const attempts: PracticeAttempt[] = [];
  for (let day = -6; day <= 0; day++) {
    for (let i = 0; i < 10; i++)
      attempts.push({
        id: `sample-${day}-${i}`,
        word: ["MA", "BÀ", "CÁ", "THỎ", "MŨ", "MẸ"][i % 6] ?? "MA",
        tone: TONES[i % 6] ?? "Ngang",
        correct: i < 6 + Math.floor((day + 6) / 2),
        dateKey: dateKey(offset(now, day)),
        time: "09:00",
        seconds: 60,
      });
  }
  return summarizeProgress(attempts, now);
}
export function addPractice(
  data: ProgressData,
  input: { word: string; tone: ToneName; correct: boolean; seconds?: number },
  now: Date,
): ProgressData {
  return summarizeProgress(
    [
      ...data.attempts,
      {
        id: `${now.getTime()}-${data.attempts.length}`,
        word: input.word,
        tone: input.tone,
        correct: input.correct,
        seconds: Math.max(0, input.seconds ?? 0),
        dateKey: dateKey(now),
        time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      },
    ],
    now,
  );
}
export function addCorrectPractice(
  data: ProgressData,
  input: { word: string; tone: ToneName },
  now: Date,
): ProgressData {
  return addPractice(data, { ...input, correct: true }, now);
}
export function loadProgress(now = new Date()): ProgressData {
  if (typeof window === "undefined") return createEmptyProgress(now);
  try {
    const stored = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (stored) return summarizeProgress(z.array(attemptSchema).parse(JSON.parse(stored)), now);
    // Only the actual word log from v1 is recoverable; its chart and tone values mixed in samples.
    const legacy = window.localStorage.getItem("elokid.progress.v1");
    if (legacy) {
      const parsed = z
        .object({
          logDateKey: z.string(),
          todayLog: z.array(
            z.object({ id: z.string(), word: z.string(), tone: toneNameSchema, time: z.string() }),
          ),
        })
        .parse(JSON.parse(legacy));
      return summarizeProgress(
        parsed.todayLog.map((a) => ({
          ...a,
          correct: true,
          dateKey: parsed.logDateKey,
          seconds: 0,
        })),
        now,
      );
    }
  } catch {
    /* Invalid storage starts empty. */
  }
  return createEmptyProgress(now);
}
export function saveProgress(data: ProgressData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(data.attempts));
  } catch {
    /* Practice remains usable without storage. */
  }
  window.dispatchEvent(new Event(PROGRESS_CHANGED_EVENT));
}
export function recordPractice(
  input: {
    word: string;
    tone: ToneName;
    correct: boolean;
    seconds?: number;
    lessonWordId?: string;
  },
  now = new Date(),
): ProgressData {
  const next = addPractice(loadProgress(now), input, now);
  if (input.correct && input.lessonWordId) recordWordCorrect(input.lessonWordId);
  saveProgress(next);
  return next;
}
export function recordCorrectPractice(
  word: string,
  tone: ToneName,
  now = new Date(),
): ProgressData {
  return recordPractice({ word, tone, correct: true }, now);
}
export function clearProgress(now = new Date()): ProgressData {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(LESSON_PROGRESS_STORAGE_KEY);
    window.localStorage.removeItem("elokid.progress.v1");
  }
  const empty = createEmptyProgress(now);
  saveProgress(empty);
  return empty;
}

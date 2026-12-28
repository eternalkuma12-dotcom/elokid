import { z } from "zod";
import { ALL_LESSONS, STAGES, type Lesson, type PracticeWord, type Stage } from "./lessons";

export const LESSON_PROGRESS_STORAGE_KEY = "elokid.lessons.v1";

const lessonProgressSchema = z.object({ correct: z.array(z.string()) });
/** `correct` lists the ids of words the child has said correctly at least once. */
export type LessonProgress = z.infer<typeof lessonProgressSchema>;

export const EMPTY_LESSON_PROGRESS: LessonProgress = { correct: [] };
export const MAX_LESSON_STARS = 3;

export function wordId(lesson: Lesson, word: PracticeWord): string {
  return `${lesson.id}:${word.text}`;
}

export function markWordCorrect(progress: LessonProgress, id: string): LessonProgress {
  return progress.correct.includes(id) ? progress : { correct: [...progress.correct, id] };
}

export function summarizeLesson(lesson: Lesson, progress: LessonProgress) {
  const total = lesson.words.length;
  const doneWords = lesson.words.map((word) => progress.correct.includes(wordId(lesson, word)));
  const done = doneWords.filter(Boolean).length;
  const completed = total > 0 && done === total;
  const stars = completed ? 3 : done === 0 ? 0 : done * 2 >= total ? 2 : 1;
  const firstOpen = doneWords.indexOf(false);
  return { total, done, doneWords, completed, stars, nextIndex: firstOpen === -1 ? 0 : firstOpen };
}

export function summarizeStage(stage: Stage, progress: LessonProgress) {
  const summaries = stage.lessons.map((lesson) => summarizeLesson(lesson, progress));
  const totalLessons = summaries.length;
  const completedLessons = summaries.filter((summary) => summary.completed).length;
  return {
    totalLessons,
    completedLessons,
    completed: totalLessons > 0 && completedLessons === totalLessons,
    percent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
    stars: summaries.reduce((sum, summary) => sum + summary.stars, 0),
    maxStars: totalLessons * MAX_LESSON_STARS,
  };
}

/** Stages 1 and 2 are always open; stage 3 stays locked until every stage 2 lesson is completed. */
export function isStageLocked(stageNumber: Stage["number"], progress: LessonProgress): boolean {
  if (stageNumber !== 3) return false;
  const stageTwo = STAGES.find((stage) => stage.number === 2);
  return !stageTwo || !summarizeStage(stageTwo, progress).completed;
}

export function nextOpenLesson(progress: LessonProgress): Lesson | undefined {
  return ALL_LESSONS.find((lesson) => !summarizeLesson(lesson, progress).completed);
}

export function loadLessonProgress(): LessonProgress {
  if (typeof window === "undefined") return EMPTY_LESSON_PROGRESS;
  try {
    const stored = window.localStorage.getItem(LESSON_PROGRESS_STORAGE_KEY);
    if (!stored) return EMPTY_LESSON_PROGRESS;
    return lessonProgressSchema.parse(JSON.parse(stored));
  } catch {
    return EMPTY_LESSON_PROGRESS;
  }
}

export function recordWordCorrect(id: string): LessonProgress {
  const next = markWordCorrect(loadLessonProgress(), id);
  try {
    window.localStorage.setItem(LESSON_PROGRESS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Practice remains usable when browser storage is unavailable.
  }
  return next;
}

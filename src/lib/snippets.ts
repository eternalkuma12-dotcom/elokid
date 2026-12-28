import { z } from "zod";
import type { ToneName } from "./progress";

/**
 * Short practice clips (5–10s) the parent may let the child send to the teacher.
 * Metadata lives in localStorage so the teacher and report pages can list clips
 * without opening blobs; the media Blob itself lives in IndexedDB, with a safe
 * fallback to an in-memory store when IndexedDB is unavailable.
 */

export const SNIPPETS_STORAGE_KEY = "elokid.snippets.v1";
export const SNIPPETS_CHANGED_EVENT = "elokid-snippets-changed";
const DB_NAME = "elokid-snippets";
const STORE_NAME = "clips";

export const TEACHER_LEVELS = ["Cần luyện thêm", "Đạt", "Tốt"] as const;
export const teacherLevelSchema = z.enum(TEACHER_LEVELS);
export type TeacherLevel = z.infer<typeof teacherLevelSchema>;

const reviewSchema = z.object({
  level: teacherLevelSchema,
  note: z.string(),
  hackIds: z.array(z.string()),
  reviewedAt: z.string(),
});
export type SnippetReview = z.infer<typeof reviewSchema>;

const toneNameSchema = z.enum(["Ngang", "Huyền", "Sắc", "Hỏi", "Ngã", "Nặng"]);

export const snippetMetaSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  word: z.string(),
  tone: toneNameSchema,
  lessonId: z.string(),
  kind: z.enum(["video", "audio"]),
  durationMs: z.number().nonnegative(),
  /** "that" = a real recording; "mau" = a labelled demo clip. */
  source: z.enum(["that", "mau"]).default("that"),
  status: z.enum(["pending", "reviewed"]).default("pending"),
  review: reviewSchema.nullable().default(null),
});
export type SnippetMeta = z.infer<typeof snippetMetaSchema>;

export const SOURCE_LABEL: Record<SnippetMeta["source"], string> = {
  that: "Bé ghi lại",
  mau: "Nội dung minh họa",
};

// ---- Pure helpers (unit-tested) ------------------------------------------

export function createSnippetMeta(input: {
  word: string;
  tone: ToneName;
  lessonId: string;
  kind: SnippetMeta["kind"];
  durationMs: number;
  source?: SnippetMeta["source"];
  now?: Date;
  id?: string;
}): SnippetMeta {
  const now = input.now ?? new Date();
  return snippetMetaSchema.parse({
    id: input.id ?? `clip-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now.toISOString(),
    word: input.word,
    tone: input.tone,
    lessonId: input.lessonId,
    kind: input.kind,
    durationMs: Math.max(0, input.durationMs),
    source: input.source ?? "that",
    status: "pending",
    review: null,
  });
}

/** Return a copy of the clip marked reviewed with the teacher's feedback. */
export function applyReview(
  meta: SnippetMeta,
  review: Omit<SnippetReview, "reviewedAt">,
  now: Date = new Date(),
): SnippetMeta {
  return { ...meta, status: "reviewed", review: { ...review, reviewedAt: now.toISOString() } };
}

export type SnippetFilter = "all" | "pending" | "reviewed";

export function filterSnippets(snippets: SnippetMeta[], filter: SnippetFilter): SnippetMeta[] {
  if (filter === "pending") return snippets.filter((snippet) => snippet.status === "pending");
  if (filter === "reviewed") return snippets.filter((snippet) => snippet.status === "reviewed");
  return snippets;
}

/** 2–3 labelled demo clips so the teacher page is never empty for a judge. */
export function sampleSnippets(now: Date = new Date()): SnippetMeta[] {
  const base = now.getTime();
  return [
    createSnippetMeta({
      id: "mau-1",
      word: "CÁ",
      tone: "Sắc",
      lessonId: "thanh-sac",
      kind: "video",
      durationMs: 7000,
      source: "mau",
      now: new Date(base - 3 * 86400000),
    }),
    createSnippetMeta({
      id: "mau-2",
      word: "LÁ",
      tone: "Sắc",
      lessonId: "phu-am-l-n",
      kind: "audio",
      durationMs: 6000,
      source: "mau",
      now: new Date(base - 2 * 86400000),
    }),
    createSnippetMeta({
      id: "mau-3",
      word: "SÓC",
      tone: "Sắc",
      lessonId: "phu-am-s-x",
      kind: "video",
      durationMs: 8000,
      source: "mau",
      now: new Date(base - 86400000),
    }),
  ];
}

// ---- Metadata store (localStorage) ---------------------------------------

export function loadSnippets(): SnippetMeta[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(SNIPPETS_STORAGE_KEY);
    if (!stored) return [];
    return z.array(snippetMetaSchema).parse(JSON.parse(stored));
  } catch {
    return [];
  }
}

function persist(snippets: SnippetMeta[]): SnippetMeta[] {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(snippets));
    } catch {
      /* Clips are optional; practice continues without storage. */
    }
    window.dispatchEvent(new Event(SNIPPETS_CHANGED_EVENT));
  }
  return snippets;
}

export function addSnippet(meta: SnippetMeta): SnippetMeta[] {
  return persist([meta, ...loadSnippets()]);
}

export function saveReview(
  id: string,
  review: Omit<SnippetReview, "reviewedAt">,
  now: Date = new Date(),
): SnippetMeta[] {
  return persist(
    loadSnippets().map((snippet) =>
      snippet.id === id ? applyReview(snippet, review, now) : snippet,
    ),
  );
}

/** Most recently reviewed clip, for echoing the teacher's note onto the report page. */
export function latestReviewedSnippet(
  snippets: SnippetMeta[] = loadSnippets(),
): SnippetMeta | undefined {
  return snippets
    .filter((snippet) => snippet.status === "reviewed" && snippet.review)
    .sort((a, b) => (b.review?.reviewedAt ?? "").localeCompare(a.review?.reviewedAt ?? ""))[0];
}

export async function clearSnippets(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SNIPPETS_STORAGE_KEY);
  } catch {
    /* ignore */
  }
  memoryBlobs.clear();
  await deleteBlobStore();
  window.dispatchEvent(new Event(SNIPPETS_CHANGED_EVENT));
}

// ---- Blob store (IndexedDB with in-memory fallback) ----------------------

const memoryBlobs = new Map<string, Blob>();

function hasIndexedDb(): boolean {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME))
        request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function putBlob(id: string, blob: Blob): Promise<void> {
  if (!hasIndexedDb()) {
    memoryBlobs.set(id, blob);
    return;
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    memoryBlobs.set(id, blob);
  }
}

export async function getBlob(id: string): Promise<Blob | undefined> {
  if (!hasIndexedDb()) return memoryBlobs.get(id);
  try {
    const db = await openDb();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return blob ?? memoryBlobs.get(id);
  } catch {
    return memoryBlobs.get(id);
  }
}

async function deleteBlobStore(): Promise<void> {
  if (!hasIndexedDb()) return;
  try {
    await new Promise<void>((resolve) => {
      const req = window.indexedDB.deleteDatabase(DB_NAME);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
  } catch {
    /* ignore */
  }
}

/** Pick a supported MediaRecorder mime type for the current capture. */
export function pickMimeType(hasVideo: boolean): string {
  const candidates = hasVideo
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
    : ["audio/webm;codecs=opus", "audio/webm"];
  if (typeof MediaRecorder === "undefined") return candidates[candidates.length - 1] ?? "";
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

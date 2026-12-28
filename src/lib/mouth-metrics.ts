/**
 * Pure helpers for scoring mouth shape, face framing and lighting from MediaPipe
 * output. No DOM access here so the logic stays unit-testable; the component feeds
 * it blendshapes, landmarks and a sampled brightness value.
 */

export type Blendshape = { categoryName: string; score: number };
export type Landmark = { x: number; y: number; z?: number };

export type MouthShapeResult = { score: number; cue: string };
export type FramingResult = { ok: boolean; cue: string };
export type BrightnessResult = { ok: boolean; cue: string | null };

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

/** Exponential moving average; `alpha` is how much of the new value to take (0–1). */
export function smoothValue(prev: number, next: number, alpha: number): number {
  if (!Number.isFinite(prev)) return next;
  if (!Number.isFinite(next)) return prev;
  const a = clamp01(alpha);
  return prev + a * (next - prev);
}

/** Strip Vietnamese tone marks and upper-case, so "Á"/"à" both read as "A". */
function baseVowel(symbol: string): string {
  return symbol
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
}

function scoreOf(map: Map<string, number>, name: string): number {
  return map.get(name) ?? 0;
}

type ShapeGroup = "open" | "round" | "wide" | "neutral";

function groupFor(symbol: string): ShapeGroup {
  const base = baseVowel(symbol);
  if (base === "A" || base === "Ă") return "open";
  if (base === "O" || base === "Ô" || base === "U") return "round";
  if (base === "I" || base === "Ê" || base === "E") return "wide";
  return "neutral";
}

/**
 * Score how well the measured mouth shape matches the target sound and return a
 * short, friendly Vietnamese cue for the child.
 */
export function evaluateMouthShape(
  blendshapes: Blendshape[],
  targetSymbol: string,
): MouthShapeResult {
  const map = new Map<string, number>();
  for (const shape of blendshapes) map.set(shape.categoryName, shape.score);

  const group = groupFor(targetSymbol);
  let score = 0;

  if (group === "open") {
    score = scoreOf(map, "jawOpen");
    const cue = score >= 0.55 ? "Khẩu hình đẹp rồi!" : "Há miệng to hơn chút nhé!";
    return { score: clamp01(score), cue };
  }

  if (group === "round") {
    score = Math.max(scoreOf(map, "mouthFunnel"), scoreOf(map, "mouthPucker"));
    const cue = score >= 0.45 ? "Chu môi tròn xinh quá!" : "Chu môi tròn nhỏ lại nhé!";
    return { score: clamp01(score), cue };
  }

  if (group === "wide") {
    const smile = (scoreOf(map, "mouthSmileLeft") + scoreOf(map, "mouthSmileRight")) / 2;
    const stretch = (scoreOf(map, "mouthStretchLeft") + scoreOf(map, "mouthStretchRight")) / 2;
    score = Math.max(smile, stretch);
    const cue = score >= 0.4 ? "Khẩu hình đẹp rồi!" : "Cười kéo môi sang ngang nhé!";
    return { score: clamp01(score), cue };
  }

  // Neutral sounds (Â, Ơ, Ư, consonants): reward a relaxed, slightly open mouth.
  score = scoreOf(map, "jawOpen");
  return { score: clamp01(score), cue: "Môi thả lỏng, nói nhẹ nhàng nhé!" };
}

/** Check the child sits centred in the frame at a comfortable distance. */
export function evaluateFaceFraming(landmarks: Landmark[]): FramingResult {
  if (!landmarks.length) return { ok: false, cue: "Cho Cáo nhìn thấy khuôn mặt bé nhé!" };

  let minX = 1,
    minY = 1,
    maxX = 0,
    maxY = 0;
  for (const point of landmarks) {
    if (point.x < minX) minX = point.x;
    if (point.x > maxX) maxX = point.x;
    if (point.y < minY) minY = point.y;
    if (point.y > maxY) maxY = point.y;
  }
  const centerX = (minX + maxX) / 2;
  const height = maxY - minY;

  if (height < 0.28) return { ok: false, cue: "Lại gần hơn nhé!" };
  if (height > 0.82) return { ok: false, cue: "Lùi ra chút nhé!" };
  if (Math.abs(centerX - 0.5) > 0.18) return { ok: false, cue: "Ngồi vào giữa tai Cáo nhé!" };
  return { ok: true, cue: "Vị trí đẹp rồi!" };
}

/** `average` is mean luma in 0–1 sampled from a tiny canvas. */
export function assessBrightness(average: number): BrightnessResult {
  if (average < 0.25) return { ok: false, cue: "Hơi tối rồi, bật đèn sáng hơn nhé!" };
  return { ok: true, cue: null };
}

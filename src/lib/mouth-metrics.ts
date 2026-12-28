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

/**
 * Rescale a raw blendshape so a correct, comfortable shape reads near 1.0.
 * MediaPipe blendshapes rarely approach 1.0 — `jawOpen` tops out around 0.4–0.5
 * for a mouth opened wide for "A" — so showing the raw value made a good "A"
 * stall near 50% while rounded/smiling shapes (funnel, pucker, smile) hit 90%.
 * `floor` is where scoring starts; `target` is the value that counts as a full,
 * well-formed shape and maps to 1.0.
 */
function scaleShape(raw: number, floor: number, target: number): number {
  if (target <= floor) return clamp01(raw);
  return clamp01((raw - floor) / (target - floor));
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
 *
 * Each vowel group has a signature feature (A → open jaw, O → rounded lips,
 * I → wide smile), but those features overlap: saying "O" also drops the jaw, so
 * scoring "A" on `jawOpen` alone let a rounded "O" read as a perfect "A". To tell
 * the vowels apart we measure all three shapes and subtract a penalty when a
 * *different* vowel's signature is showing — openness only counts as "A" when the
 * lips are neither rounded nor stretched into a smile.
 */
export function evaluateMouthShape(
  blendshapes: Blendshape[],
  targetSymbol: string,
): MouthShapeResult {
  const map = new Map<string, number>();
  for (const shape of blendshapes) map.set(shape.categoryName, shape.score);

  const openness = scaleShape(scoreOf(map, "jawOpen"), 0.1, 0.42);
  const roundness = scaleShape(
    Math.max(scoreOf(map, "mouthFunnel"), scoreOf(map, "mouthPucker")),
    0.12,
    0.5,
  );
  const smile = (scoreOf(map, "mouthSmileLeft") + scoreOf(map, "mouthSmileRight")) / 2;
  const stretch = (scoreOf(map, "mouthStretchLeft") + scoreOf(map, "mouthStretchRight")) / 2;
  const wideness = scaleShape(Math.max(smile, stretch), 0.12, 0.55);

  // Final score is the signature feature minus the strongest competing signature,
  // so a shape that belongs to another vowel can't score full marks here.
  const discriminate = (base: number, ...penalties: number[]) =>
    clamp01(base - Math.max(0, ...penalties));

  const group = groupFor(targetSymbol);

  if (group === "open") {
    const score = discriminate(openness, 0.7 * roundness, 0.4 * wideness);
    const cue =
      roundness > openness
        ? "Đừng chu môi, há miệng to nhé!"
        : wideness > openness
          ? "Đừng cười, há miệng to tròn nhé!"
          : score >= 0.6
            ? "Khẩu hình đẹp rồi!"
            : "Há miệng to hơn chút nhé!";
    return { score, cue };
  }

  if (group === "round") {
    const score = discriminate(roundness, 0.7 * wideness);
    const cue =
      wideness > roundness
        ? "Đừng cười, chu môi tròn nhé!"
        : score >= 0.6
          ? "Chu môi tròn xinh quá!"
          : "Chu môi tròn nhỏ lại nhé!";
    return { score, cue };
  }

  if (group === "wide") {
    const score = discriminate(wideness, 0.7 * roundness, 0.4 * openness);
    const cue =
      roundness > wideness
        ? "Đừng chu môi, cười sang ngang nhé!"
        : score >= 0.6
          ? "Khẩu hình đẹp rồi!"
          : "Cười kéo môi sang ngang nhé!";
    return { score, cue };
  }

  // Neutral sounds (Â, Ơ, Ư, consonants): reward a relaxed, slightly open mouth.
  const score = scaleShape(scoreOf(map, "jawOpen"), 0.06, 0.3);
  return { score, cue: "Môi thả lỏng, nói nhẹ nhàng nhé!" };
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

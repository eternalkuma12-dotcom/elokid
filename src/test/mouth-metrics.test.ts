import { describe, expect, it } from "vitest";
import {
  assessBrightness,
  evaluateFaceFraming,
  evaluateMouthShape,
  smoothValue,
  type Blendshape,
  type Landmark,
} from "../lib/mouth-metrics";

const shapes = (entries: Record<string, number>): Blendshape[] =>
  Object.entries(entries).map(([categoryName, score]) => ({ categoryName, score }));

describe("smoothValue", () => {
  it("returns the new value when there is no previous value", () => {
    expect(smoothValue(NaN, 0.8, 0.5)).toBe(0.8);
  });
  it("moves part-way toward the new value by alpha", () => {
    expect(smoothValue(0, 1, 0.25)).toBeCloseTo(0.25);
    expect(smoothValue(0.4, 0.4, 0.5)).toBeCloseTo(0.4);
  });
  it("clamps alpha into 0..1", () => {
    expect(smoothValue(0, 1, 2)).toBe(1);
    expect(smoothValue(0.5, 1, -1)).toBe(0.5);
  });
});

describe("evaluateMouthShape", () => {
  it("scores a wide-open jaw near full for A and Ă and nudges a closed mouth", () => {
    // A comfortable wide "A" (jawOpen ~0.42) should read as a full shape, not ~42%.
    expect(evaluateMouthShape(shapes({ jawOpen: 0.42 }), "A").score).toBeCloseTo(1);
    expect(evaluateMouthShape(shapes({ jawOpen: 0.42 }), "A").cue).toBe("Khẩu hình đẹp rồi!");
    // A half-open mouth lands mid-range.
    expect(evaluateMouthShape(shapes({ jawOpen: 0.26 }), "A").score).toBeCloseTo(0.5);
    expect(evaluateMouthShape(shapes({ jawOpen: 0.1 }), "Ă").cue).toBe("Há miệng to hơn chút nhé!");
  });
  it("rewards rounded lips for O, Ô and U", () => {
    const result = evaluateMouthShape(shapes({ mouthFunnel: 0.2, mouthPucker: 0.5 }), "U");
    expect(result.score).toBeCloseTo(1);
    expect(result.cue).toBe("Chu môi tròn xinh quá!");
    expect(evaluateMouthShape(shapes({ mouthPucker: 0.12 }), "O").cue).toBe(
      "Chu môi tròn nhỏ lại nhé!",
    );
  });
  it("rewards a wide smile for I, Ê and E", () => {
    const result = evaluateMouthShape(shapes({ mouthSmileLeft: 0.5, mouthSmileRight: 0.5 }), "I");
    expect(result.score).toBeCloseTo(0.88, 1);
    expect(result.cue).toBe("Khẩu hình đẹp rồi!");
  });
  it("reads the base vowel through a tone mark", () => {
    expect(evaluateMouthShape(shapes({ jawOpen: 0.42 }), "Á").score).toBeCloseTo(1);
  });
});

describe("evaluateFaceFraming", () => {
  const box = (cx: number, cy: number, half: number): Landmark[] => [
    { x: cx - half, y: cy - half },
    { x: cx + half, y: cy + half },
  ];
  it("asks the child to come closer when the face is small", () => {
    expect(evaluateFaceFraming(box(0.5, 0.5, 0.1)).cue).toBe("Lại gần hơn nhé!");
  });
  it("asks the child to move back when the face fills the frame", () => {
    expect(evaluateFaceFraming(box(0.5, 0.5, 0.45)).cue).toBe("Lùi ra chút nhé!");
  });
  it("asks the child to centre when off to one side", () => {
    expect(evaluateFaceFraming(box(0.2, 0.5, 0.2)).cue).toBe("Ngồi vào giữa tai Cáo nhé!");
  });
  it("confirms a good position", () => {
    expect(evaluateFaceFraming(box(0.5, 0.5, 0.2))).toEqual({ ok: true, cue: "Vị trí đẹp rồi!" });
  });
  it("prompts when no face is seen", () => {
    expect(evaluateFaceFraming([]).ok).toBe(false);
  });
});

describe("assessBrightness", () => {
  it("warns when the frame is too dark", () => {
    expect(assessBrightness(0.1)).toEqual({ ok: false, cue: "Hơi tối rồi, bật đèn sáng hơn nhé!" });
  });
  it("passes a well-lit frame", () => {
    expect(assessBrightness(0.6)).toEqual({ ok: true, cue: null });
  });
});

import { describe, expect, it } from "vitest";
import { computeRms, isVoice, shouldStopForSilence, VOICE_RMS_THRESHOLD } from "../lib/audio-vad";

describe("computeRms", () => {
  it("is zero for silence and an empty frame", () => {
    expect(computeRms([])).toBe(0);
    expect(computeRms([0, 0, 0, 0])).toBe(0);
  });
  it("matches the root-mean-square of the samples", () => {
    expect(computeRms([1, -1, 1, -1])).toBeCloseTo(1);
    expect(computeRms([0.5, -0.5])).toBeCloseTo(0.5);
  });
});

describe("isVoice", () => {
  it("treats frames at or above the threshold as voice", () => {
    expect(isVoice(VOICE_RMS_THRESHOLD)).toBe(true);
    expect(isVoice(0.001)).toBe(false);
  });
});

describe("shouldStopForSilence", () => {
  it("does not stop before the child has spoken", () => {
    expect(
      shouldStopForSilence({ startedAt: 0, lastVoiceAt: 0, now: 1000, heardVoice: false }),
    ).toBe(false);
  });
  it("stops after enough silence once voice was heard", () => {
    expect(
      shouldStopForSilence({ startedAt: 0, lastVoiceAt: 1000, now: 2600, heardVoice: true }),
    ).toBe(true);
    expect(
      shouldStopForSilence({ startedAt: 0, lastVoiceAt: 1000, now: 2000, heardVoice: true }),
    ).toBe(false);
  });
  it("stops at the hard ceiling even with no speech", () => {
    expect(
      shouldStopForSilence({ startedAt: 0, lastVoiceAt: 0, now: 9000, heardVoice: false }),
    ).toBe(true);
  });
  it("honours custom timings", () => {
    expect(
      shouldStopForSilence({
        startedAt: 0,
        lastVoiceAt: 500,
        now: 1000,
        heardVoice: true,
        silenceMs: 400,
      }),
    ).toBe(true);
    expect(
      shouldStopForSilence({
        startedAt: 0,
        lastVoiceAt: 0,
        now: 3000,
        heardVoice: false,
        maxMs: 2000,
      }),
    ).toBe(true);
  });
});

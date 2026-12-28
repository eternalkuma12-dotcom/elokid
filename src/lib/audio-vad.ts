/**
 * Pure voice-activity helpers. The component wires Web Audio (an AnalyserNode with
 * noise suppression / echo cancellation on the track) and calls these each frame to
 * drive the mic waveform and the auto-stop-on-silence behaviour.
 */

export const VOICE_RMS_THRESHOLD = 0.015;
export const SILENCE_HANG_MS = 1500;
export const MAX_LISTEN_MS = 9000;

/** Root-mean-square loudness of a frame of samples (each roughly -1..1). */
export function computeRms(samples: ArrayLike<number>): number {
  const length = samples.length;
  if (!length) return 0;
  let sum = 0;
  for (let i = 0; i < length; i++) {
    const value = samples[i] ?? 0;
    sum += value * value;
  }
  return Math.sqrt(sum / length);
}

/** True when the current frame carries speech rather than background noise. */
export function isVoice(rms: number, threshold: number = VOICE_RMS_THRESHOLD): boolean {
  return rms >= threshold;
}

export type SilenceState = {
  /** When listening began (ms, e.g. performance.now()). */
  startedAt: number;
  /** Timestamp of the last frame that carried voice; equal to startedAt before any speech. */
  lastVoiceAt: number;
  /** Current timestamp. */
  now: number;
  /** Whether any voiced frame has been seen yet. */
  heardVoice: boolean;
  silenceMs?: number;
  maxMs?: number;
};

/**
 * Decide whether to stop listening: either the hard ceiling was reached, or the
 * child spoke and has now been quiet long enough.
 */
export function shouldStopForSilence(state: SilenceState): boolean {
  const silenceMs = state.silenceMs ?? SILENCE_HANG_MS;
  const maxMs = state.maxMs ?? MAX_LISTEN_MS;
  if (state.now - state.startedAt >= maxMs) return true;
  if (state.heardVoice && state.now - state.lastVoiceAt >= silenceMs) return true;
  return false;
}

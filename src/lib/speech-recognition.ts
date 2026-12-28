/** Minimal shape of the Web Speech API we rely on, shared by the practice card
 * and the đánh vần (sound-it-out) panel so the type is defined once. */
export type SpeechRecognitionResultEvent = {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
};

export type SpeechRecognitionErrorEvent = {
  error: string;
};

export type SR = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
};

/** The vendor-prefixed SpeechRecognition constructor, or null when the browser
 * has no Web Speech API (e.g. iOS Safari) or we are rendering on the server. */
export function getRecognitionCtor(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, (new () => SR) | undefined>;
  return w["SpeechRecognition"] ?? w["webkitSpeechRecognition"] ?? null;
}

/** Keep Vietnamese vowels and tones; punctuation separates standalone words. */
export function normalizeSpeechText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/\p{P}+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

// The five Vietnamese tone marks (sắc, huyền, hỏi, ngã, nặng) as combining
// characters. Base-letter diacritics — circumflex (â ê ô), breve (ă) and horn
// (ơ ư) — are deliberately left out so "bơ" never collapses into "bo".
const TONE_MARKS = /[\u0300\u0301\u0303\u0309\u0323]/g;

/** Drop tone marks only, so "cá", "cà" and "ca" all read as the base "ca". */
export function stripTones(text: string): string {
  return text.normalize("NFD").replace(TONE_MARKS, "").normalize("NFC");
}

/**
 * Match a word alone or within a short phrase, never a substring. Tones are
 * ignored: the Web Speech recognizer drops or mishears the tone on an isolated
 * child's syllable too often to fail a correctly pronounced word on it.
 *
 * A natural lead-in word is allowed ("con cá"), but a syllable-by-syllable
 * sound-out ("cờ a ca sắc cá") is rejected even though it ends in the word: we
 * cap how many extra tokens may surround the target.
 */
export function isCorrectWord(transcript: string, target: string): boolean {
  const heard = stripTones(normalizeSpeechText(transcript));
  const expected = stripTones(normalizeSpeechText(target));
  if (!expected) return false;
  if (heard === expected) return true;
  if (!` ${heard} `.includes(` ${expected} `)) return false;
  const heardTokens = heard.split(" ").length;
  const expectedTokens = expected.split(" ").length;
  // One stray word (e.g. "con" in "con cá") is fine; more than that reads as a
  // spell-out or a run-on sentence and should not count as saying the word.
  return heardTokens <= expectedTokens + 1;
}

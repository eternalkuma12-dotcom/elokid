/** Keep Vietnamese vowels and tones; punctuation separates standalone words. */
export function normalizeSpeechText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/\p{P}+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Match a word alone or within a phrase, never a substring or a different tone. */
export function isCorrectWord(transcript: string, target: string): boolean {
  const heard = normalizeSpeechText(transcript);
  const expected = normalizeSpeechText(target);
  if (!expected) return false;
  return heard === expected || ` ${heard} `.includes(` ${expected} `);
}

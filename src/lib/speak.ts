// VNI digits for each Vietnamese mark, giving every clip a plain ASCII file name.
const VNI: Record<string, string> = {
  "\u0301": "1",
  "\u0300": "2",
  "\u0309": "3",
  "\u0303": "4",
  "\u0323": "5",
  "\u0302": "6",
  "\u031B": "7",
  "\u0306": "8",
};

/** URL of the bundled recording for a syllable, e.g. "cá" → "/audio/ca1.mp3". */
export function clipUrl(text: string): string {
  const name = text
    .trim()
    .toLowerCase()
    .replace(/đ/g, "d9")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, (mark) => VNI[mark] ?? "");
  return `/audio/${name}.mp3`;
}

let player: HTMLAudioElement | null = null;

/**
 * Read a syllable aloud from its bundled Vietnamese recording. Most computers have
 * no Vietnamese voice, and the browser would then read it with an English one, so
 * the device voice is only a backup and only when it really is Vietnamese.
 * Resolves to false when nothing could be played.
 */
export async function speakVietnamese(text: string): Promise<boolean> {
  player ??= new Audio();
  player.pause();
  player.src = clipUrl(text);
  try {
    await player.play();
    return true;
  } catch (error) {
    // Another tap replaced this clip before it started; that one is playing.
    if (error instanceof DOMException && error.name === "AbortError") return true;
  }
  if (!("speechSynthesis" in window)) return false;
  const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("vi"));
  if (!voice) return false;
  const utterance = new SpeechSynthesisUtterance(text.toLowerCase());
  utterance.lang = "vi-VN";
  utterance.rate = 0.7;
  utterance.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
  return true;
}

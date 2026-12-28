import { stripTones } from "./pronounce";

/** One spoken step of sounding a syllable out. */
export type DanhVanStep = {
  /** What the child says for this step, e.g. "cờ", "a", "ca" or "cá". */
  say: string;
  /** Child-friendly Vietnamese label shown above the step. */
  label: string;
};

// Vietnamese onsets, longest first so digraphs and trigraphs win over single
// letters ("ch" before "c", "ngh" before "ng").
const ONSETS = [
  "ngh",
  "ng",
  "nh",
  "ch",
  "gh",
  "gi",
  "kh",
  "ph",
  "qu",
  "th",
  "tr",
  "b",
  "c",
  "d",
  "đ",
  "g",
  "h",
  "k",
  "l",
  "m",
  "n",
  "p",
  "r",
  "s",
  "t",
  "v",
  "x",
] as const;

// The sound a child says for each onset (the phonic "ờ" name, not the alphabet
// letter). "k" shares the /k/ sound of "c", so it is named "cờ" too.
const ONSET_NAME: Record<string, string> = {
  b: "bờ",
  c: "cờ",
  d: "dờ",
  đ: "đờ",
  g: "gờ",
  h: "hờ",
  k: "cờ",
  l: "lờ",
  m: "mờ",
  n: "nờ",
  p: "pờ",
  r: "rờ",
  s: "sờ",
  t: "tờ",
  v: "vờ",
  x: "xờ",
  ch: "chờ",
  gh: "gờ",
  gi: "giờ",
  kh: "khờ",
  ng: "ngờ",
  ngh: "ngờ",
  nh: "nhờ",
  ph: "phờ",
  qu: "quờ",
  th: "thờ",
  tr: "trờ",
};

const TONE_NAME: Record<string, string> = {
  "\u0301": "sắc",
  "\u0300": "huyền",
  "\u0309": "hỏi",
  "\u0303": "ngã",
  "\u0323": "nặng",
};

/** The tone mark's Vietnamese name, or null for the level tone (thanh ngang). */
function detectToneName(word: string): string | null {
  const mark = word.normalize("NFD").match(/[\u0300\u0301\u0303\u0309\u0323]/);
  return mark ? (TONE_NAME[mark[0]] ?? null) : null;
}

/** Put a sắc mark on the main vowel: the last vowel before the final consonant. */
function addSac(rhyme: string): string {
  return rhyme.replace(/([aăâeêioôơuưy])(?=[^aăâeêioôơuưy]+$)/, "$1\u0301").normalize("NFC");
}

/** Split a single syllable into onset, rhyme and tone name. */
export function decomposeSyllable(word: string) {
  const full = word.normalize("NFC").trim().toLowerCase();
  const toneless = stripTones(full);
  // Only treat a prefix as the onset when a rhyme follows it, so a bare vowel
  // such as "ô" keeps an empty onset.
  const onset = ONSETS.find((o) => toneless.startsWith(o) && toneless.length > o.length) ?? "";
  const bareRhyme = toneless.slice(onset.length);
  // A rhyme ending in c/ch/p/t cannot carry the level tone, so it is read with
  // sắc when sounding out: "vờ · ít · vít · vịt", never "it".
  const stopped = /(?:ch|[cpt])$/.test(bareRhyme);
  const rhyme = stopped ? addSac(bareRhyme) : bareRhyme;
  const blend = stopped ? onset + rhyme : toneless;
  return { full, toneless, onset, rhyme, blend, toneName: detectToneName(full) };
}

/**
 * Build the spoken steps for sounding a syllable out (đánh vần):
 * âm đầu → vần → ghép tiếng → đọc cả từ (with the tone added). Steps
 * that would just repeat the previous sound are dropped, so a flat word like
 * "ma" becomes "mờ · a · ma" rather than repeating "ma".
 */
export function syllableSteps(word: string): DanhVanStep[] {
  const { full, blend, onset, rhyme, toneName } = decomposeSyllable(word);
  const steps: DanhVanStep[] = [];
  const push = (say: string, label: string) => {
    if (say && steps[steps.length - 1]?.say !== say) steps.push({ say, label });
  };
  if (onset) push(ONSET_NAME[onset] ?? onset, "Âm đầu");
  push(rhyme, "Vần");
  push(blend, "Ghép tiếng");
  push(full, toneName ? `Thêm thanh ${toneName}` : "Đọc cả từ");
  return steps;
}

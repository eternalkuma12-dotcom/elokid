import { describe, expect, it } from "vitest";
import { isCorrectWord } from "../lib/pronounce";

describe("isCorrectWord", () => {
  it.each(["cá", "con cá", "chữ cá", "cá à", "cá.", "  CÁ  ", "cá;", "cá:", "‘cá’", "con,cá!?"])(
    "accepts a standalone target in %s",
    (transcript) => {
      expect(isCorrectWord(transcript, "CÁ")).toBe(true);
    },
  );
  it("normalizes punctuation and whitespace on both sides", () => {
    expect(isCorrectWord("  chữ\tca\u0301:  ", " CÁ! ")).toBe(true);
    expect(isCorrectWord("các", "cá")).toBe(false);
    expect(isCorrectWord("abcá", "cá")).toBe(false);
    expect(isCorrectWord("cá", " ; ")).toBe(false);
  });
  it("accepts cá for CÁ without regard to letter case", () => {
    expect(isCorrectWord("Cá", "CÁ")).toBe(true);
    expect(isCorrectWord("CÁ", "CÁ")).toBe(true);
  });
  it("rejects other tones", () => {
    expect(isCorrectWord("ca", "CÁ")).toBe(false);
    expect(isCorrectWord("cà", "CÁ")).toBe(false);
  });
  it("checks the word of the current lesson, not only CÁ", () => {
    expect(isCorrectWord("con thỏ", "THỎ")).toBe(true);
    expect(isCorrectWord("cá", "THỎ")).toBe(false);
    expect(isCorrectWord("đu.", "ĐU")).toBe(true);
  });
  it("rejects a different vowel with the same letters", () => {
    expect(isCorrectWord("bo", "BƠ")).toBe(false);
  });
});

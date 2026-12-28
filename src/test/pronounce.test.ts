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
  it("accepts the right sound even when the recognizer drops or changes the tone", () => {
    // The vi-VN recognizer often loses the tone on an isolated child's syllable.
    expect(isCorrectWord("ca", "CÁ")).toBe(true);
    expect(isCorrectWord("cà", "CÁ")).toBe(true);
    expect(isCorrectWord("ga", "GÀ")).toBe(true);
    expect(isCorrectWord("ba", "BÀ")).toBe(true);
    expect(isCorrectWord("con ga", "GÀ")).toBe(true);
    expect(isCorrectWord("nha", "NHÀ")).toBe(true);
  });
  it("still rejects a substring even once tones are ignored", () => {
    expect(isCorrectWord("cac", "CÁ")).toBe(false);
    expect(isCorrectWord("nhanh", "NHÀ")).toBe(false);
  });
  it("checks the word of the current lesson, not only CÁ", () => {
    expect(isCorrectWord("con thỏ", "THỎ")).toBe(true);
    expect(isCorrectWord("cá", "THỎ")).toBe(false);
    expect(isCorrectWord("đu.", "ĐU")).toBe(true);
  });
  it("rejects a syllable-by-syllable sound-out that ends in the word", () => {
    // "đánh vần": a tester spells the word out instead of saying it. The stream
    // ends in "cá", but the stray syllables must stop it from counting.
    expect(isCorrectWord("cờ a ca sắc cá", "CÁ")).toBe(false);
    expect(isCorrectWord("ca sắc cá", "CÁ")).toBe(false);
    expect(isCorrectWord("gờ a ga huyền gà", "GÀ")).toBe(false);
  });
  it("allows at most one natural lead-in word", () => {
    expect(isCorrectWord("con cá", "CÁ")).toBe(true);
    expect(isCorrectWord("con cá kìa", "CÁ")).toBe(false);
  });
  it("still rejects a different vowel with the same base letters (horn kept, not a tone)", () => {
    expect(isCorrectWord("bo", "BƠ")).toBe(false);
    expect(isCorrectWord("bơ", "BO")).toBe(false);
  });
});

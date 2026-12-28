import { describe, expect, it } from "vitest";
import { decomposeSyllable, syllableSteps } from "../lib/danh-van";

const says = (word: string) => syllableSteps(word).map((s) => s.say);

describe("decomposeSyllable", () => {
  it("splits an onset + rhyme + tone syllable", () => {
    expect(decomposeSyllable("CÁ")).toMatchObject({
      full: "cá",
      toneless: "ca",
      onset: "c",
      rhyme: "a",
      toneName: "sắc",
    });
  });
  it("prefers the longest onset (digraphs and trigraphs)", () => {
    expect(decomposeSyllable("CHÓ").onset).toBe("ch");
    expect(decomposeSyllable("NHÀ").onset).toBe("nh");
    expect(decomposeSyllable("TRĂNG").onset).toBe("tr");
    expect(decomposeSyllable("NGỰA").onset).toBe("ng");
  });
  it("keeps the rhyme's base-letter diacritics (horn, breve, circumflex)", () => {
    expect(decomposeSyllable("PHỞ")).toMatchObject({ onset: "ph", rhyme: "ơ", toneName: "hỏi" });
    expect(decomposeSyllable("BÓNG")).toMatchObject({ onset: "b", rhyme: "ong", toneName: "sắc" });
  });
  it("leaves a bare vowel with an empty onset", () => {
    expect(decomposeSyllable("Ô")).toMatchObject({ onset: "", rhyme: "ô", toneName: null });
  });
});

describe("syllableSteps", () => {
  it("sounds a toned word out part by part", () => {
    expect(says("CÁ")).toEqual(["cờ", "a", "ca", "cá"]);
    expect(says("BÓNG")).toEqual(["bờ", "ong", "bong", "bóng"]);
    expect(says("NGỰA")).toEqual(["ngờ", "ưa", "ngưa", "ngựa"]);
  });
  it("reads rhymes ending in c, ch, p or t with sắc", () => {
    expect(says("VỊT")).toEqual(["vờ", "ít", "vít", "vịt"]);
    expect(says("MẮT")).toEqual(["mờ", "ắt", "mắt"]);
    expect(says("MỰC")).toEqual(["mờ", "ức", "mức", "mực"]);
    expect(says("ẾCH")).toEqual(["ếch"]);
  });
  it("labels the final step with the tone being added", () => {
    const last = syllableSteps("CÁ").at(-1);
    expect(last).toMatchObject({ say: "cá", label: "Thêm thanh sắc" });
  });
  it("drops steps that would just repeat the previous sound", () => {
    // A flat (ngang) word needs no tone step, so "ca" is not spoken twice.
    expect(says("MA")).toEqual(["mờ", "a", "ma"]);
    // A bare vowel collapses to a single step.
    expect(says("Ô")).toEqual(["ô"]);
  });
});

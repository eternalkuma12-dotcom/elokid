import { describe, expect, it } from "vitest";
import { shouldOfferSpeechSimulation } from "../lib/speech";

describe("shouldOfferSpeechSimulation", () => {
  it.each(["not-allowed", "service-not-allowed", "audio-capture"])(
    "offers simulation after %s",
    (error) => {
      expect(shouldOfferSpeechSimulation(error)).toBe(true);
    },
  );

  it.each(["no-speech", "network", "aborted"])("keeps normal retry feedback after %s", (error) => {
    expect(shouldOfferSpeechSimulation(error)).toBe(false);
  });
});

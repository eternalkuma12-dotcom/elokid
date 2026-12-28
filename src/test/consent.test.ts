import { afterEach, describe, expect, it } from "vitest";
import {
  CONSENT_STORAGE_KEY,
  DEFAULT_CONSENT,
  decideConsent,
  hasDecided,
  loadConsent,
  revokeConsent,
  setSaveClips,
} from "../lib/consent";

afterEach(() => window.localStorage.clear());

describe("consent", () => {
  it("starts undecided with nothing allowed", () => {
    expect(loadConsent()).toEqual(DEFAULT_CONSENT);
    expect(hasDecided(loadConsent())).toBe(false);
  });

  it("records a parent decision and persists it", () => {
    const consent = decideConsent({ media: true, saveClips: true });
    expect(consent.media).toBe(true);
    expect(consent.saveClips).toBe(true);
    expect(hasDecided(consent)).toBe(true);
    expect(loadConsent()).toEqual(consent);
  });

  it("can toggle only the clip permission", () => {
    decideConsent({ media: true, saveClips: false });
    const next = setSaveClips(true);
    expect(next.media).toBe(true);
    expect(next.saveClips).toBe(true);
    expect(loadConsent().saveClips).toBe(true);
  });

  it("revokes every permission but keeps a decision stamp", () => {
    decideConsent({ media: true, saveClips: true });
    const revoked = revokeConsent();
    expect(revoked.media).toBe(false);
    expect(revoked.saveClips).toBe(false);
    expect(hasDecided(revoked)).toBe(true);
  });

  it("falls back to the default when storage is corrupt", () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "{not json");
    expect(loadConsent()).toEqual(DEFAULT_CONSENT);
  });
});

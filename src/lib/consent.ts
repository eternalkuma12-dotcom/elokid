import { z } from "zod";

export const CONSENT_STORAGE_KEY = "elokid.consent.v1";
export const CONSENT_CHANGED_EVENT = "elokid-consent-changed";

const consentSchema = z.object({
  version: z.literal(1),
  /** Parent allowed on-device camera/mouth recognition. */
  media: z.boolean(),
  /** Parent allowed saving short clips to the device for the teacher. */
  saveClips: z.boolean(),
  /** ISO timestamp of the decision, or null if not decided yet. */
  decidedAt: z.string().nullable(),
});

export type Consent = z.infer<typeof consentSchema>;

export const DEFAULT_CONSENT: Consent = {
  version: 1,
  media: false,
  saveClips: false,
  decidedAt: null,
};

/** A parent has made a choice once a decision timestamp exists. */
export function hasDecided(consent: Consent): boolean {
  return consent.decidedAt !== null;
}

export function loadConsent(): Consent {
  if (typeof window === "undefined") return DEFAULT_CONSENT;
  try {
    const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!stored) return DEFAULT_CONSENT;
    return consentSchema.parse(JSON.parse(stored));
  } catch {
    return DEFAULT_CONSENT;
  }
}

export function saveConsent(consent: Consent): Consent {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));
    } catch {
      /* Practice stays usable without storage. */
    }
    window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
  }
  return consent;
}

/** Record a parent decision, stamping the current time. */
export function decideConsent(
  input: { media: boolean; saveClips: boolean },
  now: Date = new Date(),
): Consent {
  return saveConsent({
    version: 1,
    media: input.media,
    saveClips: input.saveClips,
    decidedAt: now.toISOString(),
  });
}

/** Flip just the clip-saving permission, keeping the rest. */
export function setSaveClips(allowed: boolean, now: Date = new Date()): Consent {
  const current = loadConsent();
  return saveConsent({
    ...current,
    saveClips: allowed,
    decidedAt: current.decidedAt ?? now.toISOString(),
  });
}

/** Parent withdraws all permissions. */
export function revokeConsent(): Consent {
  return saveConsent({ ...DEFAULT_CONSENT, decidedAt: new Date().toISOString() });
}

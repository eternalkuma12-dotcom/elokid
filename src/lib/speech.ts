/** Errors after which the child can still try the river game without a working microphone. */
export function shouldOfferSpeechSimulation(error: string): boolean {
  return error === "not-allowed" || error === "service-not-allowed" || error === "audio-capture";
}

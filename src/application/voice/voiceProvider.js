import { mockVoiceProvider } from "./mockVoiceProvider";

/**
 * Every voice provider must implement: startListening(), stopListening(),
 * speak(text), onTranscript(callback), isSupported. V1 ships only the mock
 * below; a real STT/TTS vendor can be swapped in later by implementing this
 * same shape and calling setVoiceProvider() -- no call-site changes needed.
 */

let activeProvider = mockVoiceProvider;

export function getVoiceProvider() {
  return activeProvider;
}

export function setVoiceProvider(provider) {
  activeProvider = provider;
}

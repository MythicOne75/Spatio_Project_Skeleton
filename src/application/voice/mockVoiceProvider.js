const CANNED_TRANSCRIPT = "Add 3 more stories to the building.";
const LISTEN_DURATION_MS = 1200;

let transcriptListeners = [];
let listenTimeout = null;

export const mockVoiceProvider = {
  isSupported: true,

  startListening() {
    clearTimeout(listenTimeout);

    listenTimeout = setTimeout(() => {
      transcriptListeners.forEach((callback) => callback(CANNED_TRANSCRIPT));
    }, LISTEN_DURATION_MS);
  },

  stopListening() {
    clearTimeout(listenTimeout);
  },

  speak() {
    return Promise.resolve();
  },

  onTranscript(callback) {
    transcriptListeners.push(callback);

    return () => {
      transcriptListeners = transcriptListeners.filter((cb) => cb !== callback);
    };
  },
};

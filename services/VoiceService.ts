import Voice, {
  SpeechErrorEvent,
  SpeechResultsEvent,
} from "@react-native-voice/voice";
import * as Speech from "expo-speech";

export interface VoiceResult {
  text: string;
  isFinal: boolean;
}

export const VoiceService = {
  /**
   * Initialize voice listeners
   */
  init: (
    onResult: (result: VoiceResult) => void,
    onError: (error: any) => void,
  ) => {
    Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value.length > 0) {
        console.log("Voice Result (Success):", e.value[0]);
        onResult({ text: e.value[0], isFinal: true });
      }
    };

    Voice.onSpeechPartialResults = (e: SpeechResultsEvent) => {
      if (e.value && e.value.length > 0) {
        console.log("Voice Result (Partial):", e.value[0]);
        onResult({ text: e.value[0], isFinal: false });
      }
    };

    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      const errorCode = String(e.error?.code || e.error);
      if (errorCode === "5" || errorCode === "7") {
        // Log as regular log to avoid red error screen but still show in terminal
        console.log(
          "Speech recognition info (Code " + errorCode + "):",
          e.error?.message || e.error,
        );
      } else {
        console.error("Speech recognition error:", e.error);
      }
      onError(e.error);
    };
  },

  /**
   * Start listening
   */
  start: async (locale: string = "vi-VN") => {
    try {
      await Voice.start(locale);
    } catch (error) {
      console.error("Failed to start voice recognition:", error);
      throw error;
    }
  },

  /**
   * Stop listening
   */
  stop: async () => {
    try {
      await Voice.stop();
    } catch {
      // Ignore stop errors as they often happen if already stopping
    }
  },

  /**
   * Destroy voice listeners
   */
  destroy: async () => {
    try {
      await Voice.destroy();
      Voice.removeAllListeners();
    } catch (error) {
      console.error("Failed to destroy voice listeners:", error);
    }
  },

  /**
   * Speak back to user (TTS)
   */
  speak: (text: string, locale: string = "vi-VN") => {
    Speech.speak(text, { language: locale });
  },
};

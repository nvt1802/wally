import { VoiceResult, VoiceService } from "@/services/VoiceService";
import { useToastStore } from "@/store/useToastStore";
import { useThemeColors } from "@/utils/theme";
import { BlurView } from "expo-blur";
import { Mic, X } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

interface VoiceModalProps {
  visible: boolean;
  onClose: () => void;
  onFinalResult: (text: string) => void;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  visible,
  onClose,
  onFinalResult,
}) => {
  const { t } = useTranslation();
  const { text, subText, primary, isLight } = useThemeColors();
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasNotified, setHasNotified] = useState(false);

  const scale = useSharedValue(1);

  const startListening = useCallback(async () => {
    try {
      setTranscript("");
      setIsListening(true);
      setHasNotified(false);
      VoiceService.init(
        (result: VoiceResult) => {
          setTranscript(result.text);
          if (result.isFinal && !hasNotified) {
            console.log("VoiceModal - Final Transcript:", result.text);
            setHasNotified(true);
            // Wait a bit before closing to let user see the final text
            setTimeout(() => {
              onFinalResult(result.text);
              onClose();
            }, 1000);
          }
        },
        (error) => {
          if (hasNotified) return;
          setHasNotified(true);

          const errorCode = String(error?.code || error);
          const { showToast } = useToastStore.getState();

          if (errorCode === "5") {
            showToast(
              t(
                "transactions.error_voice_busy",
                "Dịch vụ giọng nói đang bận. Vui lòng thử lại sau.",
              ),
              "error",
            );
          } else if (errorCode === "7") {
            showToast(
              t(
                "transactions.error_voice_no_input",
                "Không nghe thấy âm thanh. Vui lòng thử lại.",
              ),
              "info",
            );
          } else {
            showToast(
              t(
                "transactions.error_voice_recognition",
                "Lỗi nhận diện giọng nói. Vui lòng thử lại.",
              ),
              "error",
            );
          }

          console.error("Voice Error:", error);
          setIsListening(false);
          onClose();
        },
      );
      await VoiceService.start();
      setIsInitialized(true);
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  }, [onClose, onFinalResult, hasNotified, t]);

  const stopListening = useCallback(async () => {
    if (isInitialized) {
      await VoiceService.stop();
      await VoiceService.destroy();
      setIsInitialized(false);
    }
    setIsListening(false);
  }, [isInitialized]);

  useEffect(() => {
    if (visible) {
      startListening();
      scale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 500 }),
          withTiming(1, { duration: 500 }),
        ),
        -1,
        true,
      );
    } else {
      if (isInitialized) {
        stopListening();
      }
      scale.value = 1;
    }

    return () => {
      if (isInitialized) {
        VoiceService.stop();
        VoiceService.destroy();
      }
    };
  }, [visible, scale, startListening, stopListening, isInitialized]);

  const micStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.container}>
        <BlurView
          intensity={isLight ? 60 : 40}
          style={StyleSheet.absoluteFill}
          tint={isLight ? "light" : "dark"}
        />

        <View
          style={[
            styles.content,
            { backgroundColor: isLight ? "white" : "#1E293B" },
          ]}
        >
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <X size={20} color={subText} />
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.micCircle,
              { backgroundColor: primary + "20" },
              micStyle,
            ]}
          >
            <Mic size={40} color={primary} />
          </Animated.View>

          <Text style={[styles.title, { color: text }]}>
            {isListening
              ? t("common.listening", "Đang lắng nghe...")
              : t("common.processing", "Đang xử lý...")}
          </Text>

          <View style={styles.transcriptContainer}>
            <Text style={[styles.transcript, { color: text }]}>
              {transcript ||
                t("common.voice_hint", "Hãy nói nội dung giao dịch...")}
            </Text>
          </View>

          {isListening && transcript.length > 0 && (
            <TouchableOpacity
              style={[styles.finishBtn, { backgroundColor: primary }]}
              onPress={() => {
                onFinalResult(transcript);
                onClose();
              }}
            >
              <Text style={styles.finishBtnText}>
                {t("common.finish", "Hoàn tất")}
              </Text>
            </TouchableOpacity>
          )}

          <Text style={[styles.hint, { color: subText }]}>
            {t("common.voice_example", "Ví dụ: 'Ăn trưa 50 nghìn ví tiền mặt'")}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  finishBtn: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 20,
    marginBottom: 20,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  finishBtnText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 32,
    alignItems: "center",
    minHeight: 400,
  },
  closeBtn: {
    position: "absolute",
    right: 20,
    top: 20,
    padding: 8,
  },
  micCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 24,
  },
  transcriptContainer: {
    width: "100%",
    padding: 20,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.03)",
    minHeight: 100,
    justifyContent: "center",
    marginBottom: 24,
  },
  transcript: {
    fontSize: 18,
    textAlign: "center",
    fontStyle: "italic",
    lineHeight: 26,
  },
  hint: {
    fontSize: 12,
    textAlign: "center",
    opacity: 0.6,
  },
});

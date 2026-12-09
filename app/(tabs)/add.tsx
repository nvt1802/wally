import { VoiceModal } from "@/components/modals/VoiceModal";
import { BatchTransactionForm } from "@/components/transactions/BatchTransactionForm";
import {
  EntryMode,
  EntryModeSwitcher,
} from "@/components/transactions/EntryModeSwitcher";
import { OCRScanner } from "@/components/transactions/OCRScanner";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { TransactionHeader } from "@/components/transactions/TransactionHeader";
import { AIService } from "@/services/AIService";
import { OCRResult } from "@/services/OCRService";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  View,
} from "react-native";

export default function AddTransactionScreen() {
  const router = useRouter();
  const { id: transactionId } = useLocalSearchParams<{ id: string }>();
  const { appTheme, backgroundImageSetting } = useSettingsStore();
  const [showScanner, setShowScanner] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const [ocrData, setOcrData] = useState<OCRResult | undefined>(undefined);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [focusKey, setFocusKey] = useState(0);
  const [entryMode, setEntryMode] = useState<EntryMode>("single");
  const [batchScanTrigger, setBatchScanTrigger] = useState(0);

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";

  useFocusEffect(
    React.useCallback(() => {
      setOcrData(undefined); // Reset OCR data too
      setFocusKey((prev) => prev + 1); // Force form remount to clear old values
    }, []),
  );

  const handleScanComplete = (result: OCRResult) => {
    setOcrData(result);
    setShowScanner(false);
  };

  const handleVoiceComplete = async (text: string) => {
    try {
      setIsProcessingVoice(true);
      const result = await AIService.parseVoiceTransaction(text);
      console.log("AIService - Parse Voice Result:", result);
      if (result && result.amount) {
        setOcrData({
          amount: result.amount,
          categoryName: result.categoryName,
          note: result.note,
          date: new Date().toISOString(),
          type: result.type,
          source: "voice",
        } as any);
      }
    } catch (error) {
      console.error("Failed to parse voice transaction:", error);
    } finally {
      setIsProcessingVoice(false);
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme, backgroundImageSetting)}
      className="flex-1"
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 60,
            paddingBottom: 120,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <TransactionHeader
            isEditing={!!transactionId}
            textColor={textColor}
            subTextColor={subTextColor}
            onScanPress={() => {
              if (entryMode === "batch") {
                setBatchScanTrigger((prev) => prev + 1);
              } else {
                setShowScanner(true);
              }
            }}
            onVoicePress={entryMode === "single" ? () => setShowVoice(true) : undefined}
            isProcessingVoice={isProcessingVoice}
          />

          {!transactionId && (
            <EntryModeSwitcher
              mode={entryMode}
              onModeChange={setEntryMode}
              isLight={isLight}
            />
          )}

          {entryMode === "batch" && !transactionId ? (
            <BatchTransactionForm
              key={`batch-form-${focusKey}`}
              scanTrigger={batchScanTrigger}
              onSuccess={() => {
                router.replace("/transactions");
              }}
            />
          ) : (
            <TransactionForm
              key={`add-form-${focusKey}`}
              transactionId={transactionId}
              ocrData={ocrData}
              onSuccess={() => {
                router.replace("/transactions");
              }}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={showScanner}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowScanner(false)}
      >
        <View className="flex-1 bg-black">
          <OCRScanner
            onScanComplete={handleScanComplete}
            onClose={() => setShowScanner(false)}
          />
        </View>
      </Modal>
      <VoiceModal
        visible={showVoice}
        onClose={() => setShowVoice(false)}
        onFinalResult={handleVoiceComplete}
      />
    </ImageBackground>
  );
}

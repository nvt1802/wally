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
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function TransactionFormScreen() {
  const router = useRouter();
  const { id: transactionId } = useLocalSearchParams<{ id: string }>();
  const { appTheme } = useSettingsStore();
  const { t } = useTranslation();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const [showScanner, setShowScanner] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const [ocrData, setOcrData] = useState<OCRResult | undefined>(undefined);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [entryMode, setEntryMode] = useState<EntryMode>("single");
  const [batchScanTrigger, setBatchScanTrigger] = useState(0);

  const handleScanComplete = (result: OCRResult) => {
    setOcrData(result);
    setShowScanner(false);
  };

  const handleVoiceComplete = async (text: string) => {
    try {
      setIsProcessingVoice(true);
      const result = await AIService.parseVoiceTransaction(text);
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
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="pt-[60px] pb-5 px-5 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-11 h-11 rounded-full bg-white/10 items-center justify-center border border-white/10"
        >
          <ChevronLeft size={24} color={isLight ? "#1F2937" : "white"} />
        </TouchableOpacity>
        <Text className={`${textColor} text-xl font-black`}>
          {transactionId
            ? t("transactions.edit_title")
            : t("transactions.new_transaction")}
        </Text>
        <View className="w-11" />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 120,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <TransactionHeader
            isEditing={!!transactionId}
            textColor={textColor}
            subTextColor={subTextColor}
            onScanPress={
              transactionId
                ? undefined
                : () => {
                    if (entryMode === "batch") {
                      setBatchScanTrigger((prev) => prev + 1);
                    } else {
                      setShowScanner(true);
                    }
                  }
            }
            onVoicePress={
              transactionId || entryMode === "batch"
                ? undefined
                : () => setShowVoice(true)
            }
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
              scanTrigger={batchScanTrigger}
              onSuccess={() => {
                router.back();
              }}
            />
          ) : (
            <TransactionForm
              transactionId={transactionId}
              ocrData={ocrData}
              onSuccess={() => {
                router.back();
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

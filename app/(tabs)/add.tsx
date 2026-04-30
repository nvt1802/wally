import { OCRScanner } from "@/components/transactions/OCRScanner";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { TransactionHeader } from "@/components/transactions/TransactionHeader";
import { OCRResult } from "@/services/OCRService";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { router, useFocusEffect } from "expo-router";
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
  const { appTheme } = useSettingsStore();
  const [showScanner, setShowScanner] = useState(false);
  const [ocrData, setOcrData] = useState<OCRResult | undefined>(undefined);

  const [formKey, setFormKey] = React.useState(0);
  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";

  useFocusEffect(
    React.useCallback(() => {
      setFormKey((prev) => prev + 1);
      setOcrData(undefined); // Reset OCR data too
    }, []),
  );

  const handleScanComplete = (result: OCRResult) => {
    setOcrData(result);
    setShowScanner(false);
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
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
            isEditing={false}
            textColor={textColor}
            subTextColor={subTextColor}
            onScanPress={() => setShowScanner(true)}
          />

          <TransactionForm
            key={formKey}
            ocrData={ocrData}
            onSuccess={() => {
              router.replace("/transactions");
            }}
          />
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
    </ImageBackground>
  );
}

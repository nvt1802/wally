import { TransactionForm } from "@/components/transactions/TransactionForm";
import { TransactionHeader } from "@/components/transactions/TransactionHeader";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { router } from "expo-router";
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

export default function AddTransactionScreen() {
  const { appTheme } = useSettingsStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";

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
          />

          <TransactionForm
            onSuccess={() => {
              router.replace("/transactions");
            }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  Brain,
  Check,
  ChevronLeft,
  Cpu,
  Sparkles,
  Zap,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const AI_MODELS = [
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash",
    descriptionKey: "ai_settings.model_flash_3_desc",
    icon: Zap,
    color: "#3B82F6",
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    descriptionKey: "ai_settings.model_flash_25_desc",
    icon: Sparkles,
    color: "#10B981",
  },
  {
    id: "gemma-3-4b-it",
    name: "Gemma 3 4B",
    descriptionKey: "ai_settings.model_gemma_4b_desc",
    icon: Brain,
    color: "#A855F7",
  },
  {
    id: "gemma-3-12b-it",
    name: "Gemma 3 12B",
    descriptionKey: "ai_settings.model_gemma_12b_desc",
    icon: Cpu,
    color: "#F59E0B",
  },
  {
    id: "gemma-3-27b-it",
    name: "Gemma 3 27B",
    descriptionKey: "ai_settings.model_gemma_27b_desc",
    icon: Sparkles,
    color: "#EC4899",
  },
];

export default function AISettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { appTheme, aiModel, updateAIModel } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const handleSelectModel = async (modelId: string) => {
    Haptics.selectionAsync();
    await updateAIModel(modelId);
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-6 pt-14 pb-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full bg-white/10"
          >
            <ChevronLeft size={24} color={isLight ? "#1e293b" : "#f8fafc"} />
          </TouchableOpacity>
          <Text className={`${textColor} text-xl font-black ml-4`}>
            {t("ai_settings.title")}
          </Text>
        </View>

        <ScrollView
          className="flex-1 px-6"
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <Text className={`${subTextColor} text-sm mb-6 leading-5`}>
            {t("ai_settings.description")}
          </Text>

          {AI_MODELS.map((model) => {
            const isSelected = aiModel === model.id;
            const Icon = model.icon;

            return (
              <TouchableOpacity
                key={model.id}
                onPress={() => handleSelectModel(model.id)}
                activeOpacity={0.7}
                className="mb-4"
              >
                <GlassCard
                  intensity={
                    isSelected ? (isLight ? 90 : 40) : isLight ? 60 : 20
                  }
                  borderRadius={24}
                  className={`p-5 border-2 ${isSelected ? "border-blue-500/50" : "border-transparent"}`}
                >
                  <View className="flex-row items-center">
                    <View
                      className="w-12 h-12 rounded-2xl items-center justify-center mr-4"
                      style={{
                        backgroundColor: `${model.color}${isLight ? "20" : "40"}`,
                      }}
                    >
                      <Icon size={24} color={model.color} />
                    </View>

                    <View className="flex-1">
                      <View className="flex-row items-center justify-between">
                        <Text className={`${textColor} font-bold text-base`}>
                          {model.name}
                        </Text>
                        {isSelected && (
                          <View className="bg-blue-500 rounded-full p-1">
                            <Check size={12} color="white" />
                          </View>
                        )}
                      </View>
                      <Text
                        className={`${subTextColor} text-xs mt-1`}
                        numberOfLines={2}
                      >
                        {t(model.descriptionKey)}
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            );
          })}

          <View className="mt-8 bg-blue-500/10 p-4 rounded-3xl border border-blue-500/20">
            <Text className="text-blue-500 font-bold mb-1">
              {t("ai_settings.pro_tip_title")}
            </Text>
            <Text className={`${subTextColor} text-xs leading-5`}>
              {t("ai_settings.pro_tip_desc")}
            </Text>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

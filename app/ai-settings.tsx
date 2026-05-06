import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  Bot,
  Brain,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Mic,
  PieChart,
  Sparkles,
  Zap,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  ImageBackground,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const getModelIcon = (modelName: string) => {
  const name = modelName.toLowerCase();
  if (name.includes("flash")) return Zap;
  if (name.includes("pro")) return Sparkles;
  if (name.includes("gemma")) return Brain;
  return Cpu;
};

const getModelColor = (modelName: string) => {
  const name = modelName.toLowerCase();
  if (name.includes("flash")) return "#3B82F6";
  if (name.includes("pro")) return "#10B981";
  if (name.includes("gemma")) return "#A855F7";
  return "#F59E0B";
};

type FeatureType = "chat" | "voice" | "forecast" | "ocr";

export default function AISettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    appTheme,
    aiModelChat,
    aiModelVoice,
    aiModelForecast,
    aiModelOCR,
    availableModels,
    updateAIModel,
    fetchAvailableModels,
    isLoading,
  } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const [selectingFeature, setSelectingFeature] = useState<FeatureType | null>(
    null,
  );

  useEffect(() => {
    if (availableModels.length === 0) {
      fetchAvailableModels();
    }
  }, []);

  const handleSelectModel = async (modelId: string) => {
    if (!selectingFeature) return;
    Haptics.selectionAsync();
    await updateAIModel(modelId, selectingFeature);
    setSelectingFeature(null);
  };

  const features = [
    {
      id: "chat" as FeatureType,
      name: t("ai_settings.feature_chat", "Trợ lý Chat AI"),
      icon: Bot,
      currentModel: aiModelChat,
      color: "#6366F1",
    },
    {
      id: "voice" as FeatureType,
      name: t("ai_settings.feature_voice", "Nhập liệu giọng nói"),
      icon: Mic,
      currentModel: aiModelVoice,
      color: "#EC4899",
    },
    {
      id: "forecast" as FeatureType,
      name: t("ai_settings.feature_forecast", "Dự báo chi tiêu"),
      icon: PieChart,
      currentModel: aiModelForecast,
      color: "#3B82F6",
    },
    {
      id: "ocr" as FeatureType,
      name: t("ai_settings.feature_ocr", "Quét hóa đơn (OCR)"),
      icon: Camera,
      currentModel: aiModelOCR,
      color: "#10B981",
    },
  ];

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
            {t(
              "ai_settings.description_granular",
              "Cấu hình mô hình AI riêng biệt cho từng tính năng để tối ưu hóa hiệu suất và hạn mức.",
            )}
          </Text>

          {features.map((feature) => {
            const Icon = feature.icon;
            const modelInfo = availableModels.find(
              (m) => m.name === feature.currentModel,
            );

            return (
              <TouchableOpacity
                key={feature.id}
                onPress={() => setSelectingFeature(feature.id)}
                activeOpacity={0.7}
                className="mb-4"
              >
                <GlassCard borderRadius={24} className="p-5">
                  <View className="flex-row items-center">
                    <View
                      className="w-12 h-12 rounded-2xl items-center justify-center mr-4"
                      style={{ backgroundColor: `${feature.color}20` }}
                    >
                      <Icon size={24} color={feature.color} />
                    </View>

                    <View className="flex-1">
                      <Text className={`${textColor} font-bold text-base`}>
                        {feature.name}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <Text className="text-blue-500 text-xs font-bold">
                          {modelInfo?.displayName || feature.currentModel}
                        </Text>
                      </View>
                    </View>

                    <ChevronRight
                      size={20}
                      color={isLight ? "#94a3b8" : "#64748b"}
                    />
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
              {t(
                "ai_settings.pro_tip_granular_desc",
                "Mẹo: Sử dụng Gemini Flash cho Voice để phản hồi nhanh, và Gemini Pro hoặc Gemma 27B cho Chat để có câu trả lời sâu sắc hơn.",
              )}
            </Text>
          </View>
        </ScrollView>

        {/* Model Selection Modal */}
        <Modal
          visible={selectingFeature !== null}
          transparent
          animationType="slide"
          onRequestClose={() => setSelectingFeature(null)}
        >
          <View className="flex-1 justify-end bg-black/50">
            <View
              className={`h-[70%] rounded-t-[40px] p-6 ${isLight ? "bg-white" : "bg-slate-900"}`}
            >
              <View className="flex-row items-center justify-between mb-6">
                <Text className={`${textColor} text-xl font-bold`}>
                  {t("ai_settings.select_model", "Chọn mô hình")}
                </Text>
                <TouchableOpacity onPress={() => setSelectingFeature(null)}>
                  <Text className="text-blue-500 font-bold">
                    {t("common.close", "Đóng")}
                  </Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {isLoading && availableModels.length === 0 ? (
                  <ActivityIndicator
                    size="large"
                    color="#3B82F6"
                    className="py-10"
                  />
                ) : (
                  availableModels
                    .filter((m) => {
                      // Filter: Only multimodal for OCR
                      if (selectingFeature === "ocr") {
                        return (
                          m.description.toLowerCase().includes("multimodal") ||
                          m.name.includes("flash") ||
                          m.name.includes("pro")
                        );
                      }
                      return true;
                    })
                    .map((model) => {
                      const currentFeatureModel = features.find(
                        (f) => f.id === selectingFeature,
                      )?.currentModel;
                      const isSelected = currentFeatureModel === model.name;
                      const Icon = getModelIcon(model.name);
                      const color = getModelColor(model.name);

                      return (
                        <TouchableOpacity
                          key={model.name}
                          onPress={() => handleSelectModel(model.name)}
                          className={`mb-3 p-4 rounded-2xl border-2 ${isSelected ? "border-blue-500 bg-blue-500/5" : "border-transparent bg-slate-100/50"}`}
                          style={{
                            backgroundColor: isLight
                              ? isSelected
                                ? "#EFF6FF"
                                : "#F8FAFC"
                              : isSelected
                                ? "#1E293B"
                                : "#1E293B",
                          }}
                        >
                          <View className="flex-row items-center">
                            <View
                              className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                              style={{ backgroundColor: `${color}20` }}
                            >
                              <Icon size={20} color={color} />
                            </View>
                            <View className="flex-1">
                              <Text className={`${textColor} font-bold`}>
                                {model.displayName}
                              </Text>
                              <Text
                                className={`${subTextColor} text-[10px] mt-0.5`}
                                numberOfLines={1}
                              >
                                {model.description}
                              </Text>
                            </View>
                            {isSelected && <Check size={16} color="#3B82F6" />}
                          </View>
                        </TouchableOpacity>
                      );
                    })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </ImageBackground>
  );
}

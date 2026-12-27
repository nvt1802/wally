import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { AIUsageService, AIUsageSummary } from "@/services/AIUsageService";
import {
  LOCAL_GGUF_PRESETS,
  LocalLLMService,
  LocalModelInfo,
} from "@/services/LocalLLMService";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import {
  Activity,
  AlertCircle,
  Bot,
  Brain,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  FolderPlus,
  HardDrive,
  Mic,
  PieChart,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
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
  const [usageSummary, setUsageSummary] = useState<AIUsageSummary | null>(null);
  const [localModels, setLocalModels] = useState<LocalModelInfo[]>([]);
  const [downloadingModelKey, setDownloadingModelKey] = useState<string | null>(
    null,
  );
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [errorDialog, setErrorDialog] = useState<{
    visible: boolean;
    message: string;
  }>({ visible: false, message: "" });

  const loadUsage = useCallback(async () => {
    const [summary, locals] = await Promise.all([
      AIUsageService.getSummary(),
      LocalLLMService.listModels(),
    ]);
    setUsageSummary(summary);
    setLocalModels(locals);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadUsage();
    }, [loadUsage]),
  );

  useEffect(() => {
    if (availableModels.length === 0) {
      fetchAvailableModels();
    }
  }, [availableModels.length, fetchAvailableModels]);

  const handleResetUsage = async () => {
    Haptics.selectionAsync();
    const empty = await AIUsageService.resetStats();
    setUsageSummary(empty);
  };

  const handleDownloadLocalModel = async (model: LocalModelInfo) => {
    const preset = LOCAL_GGUF_PRESETS.find((p) => p.fileName === model.fileName);
    if (!preset || downloadingModelKey) return;

    try {
      Haptics.selectionAsync();
      setDownloadingModelKey(model.modelKey);
      setDownloadProgress(0);
      await LocalLLMService.downloadModel(preset, (p) =>
        setDownloadProgress(p),
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await loadUsage();
    } catch (error: any) {
      console.error("Download local model error:", error);
      setErrorDialog({
        visible: true,
        message: error?.message || "Không thể tải mô hình. Vui lòng thử lại.",
      });
    } finally {
      setDownloadingModelKey(null);
      setDownloadProgress(0);
    }
  };

  const handleCancelLocalDownload = async () => {
    await LocalLLMService.cancelDownload();
    setDownloadingModelKey(null);
    setDownloadProgress(0);
  };

  const handleImportLocalModel = async () => {
    try {
      Haptics.selectionAsync();
      const imported = await LocalLLMService.importCustomModel();
      if (imported) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await loadUsage();
      }
    } catch (error: any) {
      setErrorDialog({
        visible: true,
        message: error?.message || "Không thể nhập file mô hình.",
      });
    }
  };

  const handleDeleteLocalModel = async (modelKey: string) => {
    Haptics.selectionAsync();
    await LocalLLMService.deleteModel(modelKey);

    // Nếu tính năng nào đang dùng model vừa xóa, chuyển về mặc định
    if (aiModelChat === modelKey) await updateAIModel("gemini-1.5-flash", "chat");
    if (aiModelVoice === modelKey) await updateAIModel("gemini-1.5-flash", "voice");
    if (aiModelForecast === modelKey)
      await updateAIModel("gemini-1.5-flash", "forecast");
    if (aiModelOCR === modelKey) await updateAIModel("gemini-1.5-flash", "ocr");

    await loadUsage();
  };

  const formatTokenCount = (tokens: number) => {
    if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
    if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`;
    return `${tokens}`;
  };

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
          <Text className={`${subTextColor} text-sm mb-5 leading-5`}>
            {t(
              "ai_settings.description_granular",
              "Cấu hình mô hình AI riêng biệt cho từng tính năng để tối ưu hóa hiệu suất và hạn mức.",
            )}
          </Text>

          {/* Local AI Usage & Quota Card */}
          <GlassCard borderRadius={24} className="p-5 mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center gap-2">
                <View className="w-8 h-8 rounded-xl bg-blue-500/15 items-center justify-center">
                  <Activity size={16} color="#3B82F6" />
                </View>
                <Text className={`${textColor} text-sm font-black`}>
                  {t("ai_settings.usage_title")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleResetUsage}
                className="w-8 h-8 rounded-full bg-black/5 items-center justify-center"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <RotateCcw
                  size={14}
                  color={isLight ? "#64748B" : "#94A3B8"}
                />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-3 mb-3">
              <View
                className={`flex-1 p-3 rounded-2xl ${
                  isLight ? "bg-black/5" : "bg-white/5"
                }`}
              >
                <Text className={`${subTextColor} text-[10px] font-bold uppercase`}>
                  {t("ai_settings.usage_today")}
                </Text>
                <Text className={`${textColor} text-base font-black mt-0.5`}>
                  {t("ai_settings.usage_requests", {
                    count: usageSummary?.totalTodayRequests ?? 0,
                  })}
                </Text>
                <Text className="text-blue-500 text-[10px] font-bold mt-0.5">
                  {formatTokenCount(usageSummary?.totalTodayTokens ?? 0)} tokens
                </Text>
              </View>

              <View
                className={`flex-1 p-3 rounded-2xl ${
                  isLight ? "bg-black/5" : "bg-white/5"
                }`}
              >
                <Text className={`${subTextColor} text-[10px] font-bold uppercase`}>
                  {t("ai_settings.usage_month")}
                </Text>
                <Text className={`${textColor} text-base font-black mt-0.5`}>
                  {t("ai_settings.usage_requests", {
                    count: usageSummary?.totalMonthRequests ?? 0,
                  })}
                </Text>
                <Text className="text-purple-500 text-[10px] font-bold mt-0.5">
                  {formatTokenCount(usageSummary?.totalMonthTokens ?? 0)} tokens
                </Text>
              </View>
            </View>

            <Text className={`${subTextColor} text-[11px] leading-4`}>
              {t("ai_settings.usage_note")}
            </Text>
          </GlassCard>

          {features.map((feature) => {
            const Icon = feature.icon;
            const modelInfo = availableModels.find(
              (m) => m.name === feature.currentModel,
            );
            const fUsage = usageSummary?.byFeature[feature.id];
            const status = fUsage?.lastStatus || "idle";
            const statusMeta =
              status === "quota_exceeded"
                ? {
                    label: t("ai_settings.status_quota"),
                    bg: "bg-amber-500/15",
                    text: "text-amber-500",
                  }
                : status === "error"
                  ? {
                      label: t("ai_settings.status_error"),
                      bg: "bg-red-500/15",
                      text: "text-red-500",
                    }
                  : status === "ok"
                    ? {
                        label: t("ai_settings.status_ok"),
                        bg: "bg-emerald-500/15",
                        text: "text-emerald-500",
                      }
                    : {
                        label: t("ai_settings.status_idle"),
                        bg: isLight ? "bg-black/5" : "bg-white/10",
                        text: subTextColor,
                      };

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

                    <View className="flex-1 pr-2">
                      <View className="flex-row items-center justify-between gap-2">
                        <Text className={`${textColor} font-bold text-base`}>
                          {feature.name}
                        </Text>
                        <View className={`px-2 py-0.5 rounded-full ${statusMeta.bg}`}>
                          <Text className={`text-[9px] font-black ${statusMeta.text}`}>
                            {statusMeta.label}
                          </Text>
                        </View>
                      </View>
                      <View className="flex-row items-center mt-1">
                        <Text className="text-blue-500 text-xs font-bold">
                          {LocalLLMService.isLocalModel(feature.currentModel)
                            ? `${LocalLLMService.getDisplayName(feature.currentModel)} (Offline)`
                            : modelInfo?.displayName || feature.currentModel}
                        </Text>
                      </View>
                      <Text className={`${subTextColor} text-[10px] mt-1`}>
                        {t("ai_settings.usage_feature_line", {
                          today: fUsage?.todayRequests ?? 0,
                          month: fUsage?.monthRequests ?? 0,
                        })}
                        {fUsage && fUsage.monthTokens > 0
                          ? ` • ${formatTokenCount(fUsage.monthTokens)} tokens`
                          : ""}
                      </Text>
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

          {/* Offline GGUF Models Section */}
          <GlassCard borderRadius={24} className="p-5 mt-2 mb-6">
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center gap-2 flex-1 pr-2">
                <View className="w-8 h-8 rounded-xl bg-purple-500/15 items-center justify-center">
                  <HardDrive size={16} color="#A855F7" />
                </View>
                <Text className={`${textColor} text-sm font-black`}>
                  {t("ai_settings.local_title")}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleImportLocalModel}
                className="px-3 py-1.5 rounded-full bg-purple-500/15 flex-row items-center gap-1.5"
              >
                <FolderPlus size={13} color="#A855F7" />
                <Text className="text-purple-500 text-[11px] font-bold">
                  {t("ai_settings.local_import")}
                </Text>
              </TouchableOpacity>
            </View>

            <Text className={`${subTextColor} text-[11px] leading-4 mb-4`}>
              {t("ai_settings.local_desc")}
            </Text>

            <View className="gap-3">
              {localModels.map((lm) => {
                const isDownloadingThis = downloadingModelKey === lm.modelKey;
                return (
                  <View
                    key={lm.modelKey}
                    className={`p-3.5 rounded-2xl border ${
                      isLight
                        ? "border-black/5 bg-black/[0.03]"
                        : "border-white/10 bg-white/[0.04]"
                    }`}
                  >
                    <View className="flex-row items-start justify-between gap-2">
                      <View className="flex-1">
                        <View className="flex-row items-center gap-2 flex-wrap">
                          <Text className={`${textColor} text-[13px] font-bold`}>
                            {lm.displayName}
                          </Text>
                          <View className="px-2 py-0.5 rounded-full bg-purple-500/15">
                            <Text className="text-purple-500 text-[9px] font-black">
                              {lm.sizeLabel}
                            </Text>
                          </View>
                          {lm.isVision && (
                            <View className="px-2 py-0.5 rounded-full bg-blue-500/15">
                              <Text className="text-blue-500 text-[9px] font-black">
                                Vision / OCR
                              </Text>
                            </View>
                          )}
                          {lm.isDownloaded && (
                            <View className="px-2 py-0.5 rounded-full bg-emerald-500/15">
                              <Text className="text-emerald-500 text-[9px] font-black">
                                {t("ai_settings.local_downloaded")}
                              </Text>
                            </View>
                          )}
                        </View>
                        <Text
                          className={`${subTextColor} text-[11px] mt-1 leading-4`}
                        >
                          {lm.description}
                        </Text>
                      </View>

                      {lm.isDownloaded ? (
                        <TouchableOpacity
                          onPress={() => handleDeleteLocalModel(lm.modelKey)}
                          className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center"
                        >
                          <Trash2 size={14} color="#EF4444" />
                        </TouchableOpacity>
                      ) : isDownloadingThis ? (
                        <TouchableOpacity
                          onPress={handleCancelLocalDownload}
                          className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center"
                        >
                          <X size={14} color="#EF4444" />
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          disabled={Boolean(downloadingModelKey)}
                          onPress={() => handleDownloadLocalModel(lm)}
                          className={`px-3 py-1.5 rounded-full bg-blue-500 flex-row items-center gap-1 ${
                            downloadingModelKey ? "opacity-40" : ""
                          }`}
                        >
                          <Download size={12} color="#FFFFFF" />
                          <Text className="text-white text-[11px] font-black">
                            {t("ai_settings.local_download")}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {isDownloadingThis && (
                      <View className="mt-3">
                        <View className="flex-row justify-between mb-1">
                          <Text className="text-blue-500 text-[10px] font-bold">
                            {t("ai_settings.local_downloading")}
                          </Text>
                          <Text className={`${textColor} text-[10px] font-black`}>
                            {(downloadProgress * 100).toFixed(0)}%
                          </Text>
                        </View>
                        <View className="h-1.5 w-full bg-black/10 rounded-full overflow-hidden">
                          <View
                            className="h-full bg-blue-500 rounded-full"
                            style={{
                              width: `${Math.max(4, downloadProgress * 100)}%`,
                            }}
                          />
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </GlassCard>

          <View className="mt-2 bg-blue-500/10 p-4 rounded-3xl border border-blue-500/20">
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
                {localModels.some(
                  (lm) =>
                    lm.isDownloaded &&
                    (selectingFeature !== "ocr" || lm.isVision),
                ) && (
                  <View className="mb-4">
                    <Text
                      className={`${subTextColor} text-[11px] font-black uppercase tracking-wider mb-2`}
                    >
                      {t("ai_settings.local_section_title")}
                    </Text>
                    {localModels
                      .filter(
                        (lm) =>
                          lm.isDownloaded &&
                          (selectingFeature !== "ocr" || lm.isVision),
                      )
                      .map((lm) => {
                          const currentFeatureModel = features.find(
                            (f) => f.id === selectingFeature,
                          )?.currentModel;
                          const isSelected = currentFeatureModel === lm.modelKey;
                          return (
                            <TouchableOpacity
                              key={lm.modelKey}
                              onPress={() => handleSelectModel(lm.modelKey)}
                              className={`mb-2.5 p-4 rounded-2xl border-2 ${
                                isSelected
                                  ? "border-purple-500"
                                  : "border-transparent"
                              }`}
                              style={{
                                backgroundColor: isLight
                                  ? isSelected
                                    ? "#F3E8FF"
                                    : "#F8FAFC"
                                  : "#1E293B",
                              }}
                            >
                              <View className="flex-row items-center">
                                <View className="w-10 h-10 rounded-xl items-center justify-center mr-3 bg-purple-500/20">
                                  <HardDrive size={20} color="#A855F7" />
                                </View>
                                <View className="flex-1">
                                  <View className="flex-row items-center gap-2">
                                    <Text className={`${textColor} font-bold`}>
                                      {lm.displayName}
                                    </Text>
                                    <View className="px-2 py-0.5 rounded-full bg-emerald-500/15">
                                      <Text className="text-emerald-500 text-[9px] font-black">
                                        Offline
                                      </Text>
                                    </View>
                                  </View>
                                  <Text
                                    className={`${subTextColor} text-[10px] mt-0.5`}
                                    numberOfLines={1}
                                  >
                                    {lm.sizeLabel} • {lm.description}
                                  </Text>
                                </View>
                                {isSelected && (
                                  <Check size={16} color="#A855F7" />
                                )}
                              </View>
                            </TouchableOpacity>
                          );
                        })}

                      <Text
                        className={`${subTextColor} text-[11px] font-black uppercase tracking-wider mt-3 mb-2`}
                      >
                        {t("ai_settings.cloud_section_title")}
                      </Text>
                    </View>
                )}

                {isLoading && availableModels.length === 0 ? (
                  <ActivityIndicator
                    size="large"
                    color="#3B82F6"
                    className="py-10"
                  />
                ) : (
                  availableModels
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
        <Dialog
          visible={errorDialog.visible}
          onClose={() => setErrorDialog({ visible: false, message: "" })}
          onConfirm={() => setErrorDialog({ visible: false, message: "" })}
          title={t("common.error")}
          description={errorDialog.message}
          confirmLabel={t("common.close", "Đóng")}
          isDanger={true}
          hideCancel={true}
          icon={AlertCircle}
        />
      </View>
    </ImageBackground>
  );
}

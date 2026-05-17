import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAchievementStore } from "@/store/useAchievementStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import {
  BarChart2,
  Check,
  ChevronLeft,
  Home,
  Lock,
  Plus,
  Settings,
  Sparkles,
  Wallet,
} from "lucide-react-native";
import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AppearanceScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    appTheme,
    displayMode,
    themeAccent,
    backgroundImageSetting,
    updateDisplayMode,
    updateThemeAccent,
    updateBackgroundImageSetting,
    tabBarColor,
    updateTabBarColor,
    tabBarBgColor,
    updateTabBarBgColor,
  } = useSettingsStore();

  const { textColor, subTextColor, isLight } = useThemeColors();
  const { progress, fetchData } = useAchievementStore();

  // Dialog state for locked features
  const [lockDialog, setLockDialog] = React.useState({
    visible: false,
    title: "",
    description: "",
    levelRequired: 0,
  });

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const currentLevel = progress?.level || 1;

  const DISPLAY_MODES = [
    {
      id: "light",
      title: t("settings.mode_light", "Sáng (Light)"),
      subtitle: t("settings.mode_light_desc", "Độ tương phản cao"),
      bgColor: "#F8FAFC",
      isDarkPreview: false,
      levelRequired: 0,
    },
    {
      id: "dark",
      title: t("settings.mode_dark", "Tối (Dark)"),
      subtitle: t("settings.mode_dark_desc", "Dịu mắt, tiết kiệm pin"),
      bgColor: "#1E293B",
      isDarkPreview: true,
      levelRequired: 0,
    },
    {
      id: "gold",
      title: t("settings.mode_gold", "Vàng Kim"),
      subtitle: t("settings.mode_gold_desc", "Sang trọng (Lv. 10)"),
      bgColor: "#503E0D",
      isDarkPreview: true,
      levelRequired: 10,
    },
    {
      id: "midnight",
      title: t("settings.mode_midnight", "Đêm Khuya"),
      subtitle: t("settings.mode_midnight_desc", "Huyền bí (Lv. 30)"),
      bgColor: "#0B0F19",
      isDarkPreview: true,
      levelRequired: 30,
    },
  ];

  const THEME_ACCENTS: {
    id: string;
    title: string;
    subtitle: string;
    colors: [string, string];
  }[] = [
    {
      id: "ocean",
      title: t("settings.theme_ocean_drift", "Ocean Drift"),
      subtitle: t(
        "settings.theme_ocean_drift_desc",
        "Xanh dương dịu nhẹ & sâu lắng",
      ),
      colors: ["#0EA5E9", "#2563EB"],
    },
    {
      id: "forest",
      title: t("settings.theme_forest_breath", "Forest Breath"),
      subtitle: t(
        "settings.theme_forest_breath_desc",
        "Tông xanh lá thiên nhiên",
      ),
      colors: ["#10B981", "#059669"],
    },
    {
      id: "sunset",
      title: t("settings.theme_sunset_glow", "Sunset Glow"),
      subtitle: t("settings.theme_sunset_glow_desc", "Rực rỡ ánh hoàng hôn"),
      colors: ["#F43F5E", "#D946EF"],
    },
  ];

  const BACKGROUNDS = [
    {
      id: "forest",
      title: t("settings.bg_forest", "Forest"),
      source: require("@/assets/images/bg_forest.jpg"),
      levelRequired: 0,
    },
    {
      id: "sunset",
      title: t("settings.bg_abstract", "Abstract"),
      source: require("@/assets/images/bg_sunset.jpg"),
      levelRequired: 0,
    },
    {
      id: "midnight",
      title: t("settings.bg_deep_space", "Deep Space"),
      source: require("@/assets/images/bg_midnight_new.jpg"),
      levelRequired: 0,
    },
    {
      id: "ocean",
      title: t("settings.bg_ocean", "Ocean"),
      source: require("@/assets/images/wally_bg.jpg"),
      levelRequired: 0,
    },
    {
      id: "light",
      title: t("settings.bg_light", "Light"),
      source: require("@/assets/images/bg_light.jpg"),
      levelRequired: 0,
    },
    {
      id: "light_premium",
      title: t("settings.bg_aurora", "Aurora Silk"),
      source: require("@/assets/images/bg_light_premium.jpg"),
      levelRequired: 7,
    },
    {
      id: "gold",
      title: t("settings.bg_gold", "Gold"),
      source: require("@/assets/images/bg_gold.jpg"),
      levelRequired: 10,
    },

    // New premium wallpapers
    {
      id: "light_luxury",
      title: t("settings.bg_light_luxury", "Sáng Thượng Lưu"),
      source: require("@/assets/images/bg_light_luxury.jpg"),
      levelRequired: 3,
    },
    {
      id: "dark_neon",
      title: t("settings.bg_dark_neon", "Bóng Đêm Neon"),
      source: require("@/assets/images/bg_dark_neon.jpg"),
      levelRequired: 12,
    },
    {
      id: "gold_obsidian",
      title: t("settings.bg_gold_obsidian", "Vàng Hắc Thạch"),
      source: require("@/assets/images/bg_gold_obsidian.jpg"),
      levelRequired: 10,
    },
    {
      id: "midnight_nebula",
      title: t("settings.bg_midnight_nebula", "Tinh Vân Đêm Khuya"),
      source: require("@/assets/images/bg_midnight_nebula.jpg"),
      levelRequired: 30,
    },
  ];

  const isCustomImage =
    backgroundImageSetting &&
    (backgroundImageSetting.startsWith("file://") ||
      backgroundImageSetting.startsWith("content://") ||
      backgroundImageSetting.startsWith("data:") ||
      backgroundImageSetting.startsWith("ph://"));

  const customBgItem = isCustomImage
    ? {
        id: backgroundImageSetting,
        title: t("settings.bg_custom", "Ảnh cá nhân"),
        source: { uri: backgroundImageSetting },
        levelRequired: 0,
      }
    : null;

  const filteredBackgrounds = (() => {
    let list = [];
    switch (displayMode) {
      case "light":
        list = BACKGROUNDS.filter((bg) =>
          ["light_premium", "light", "gold", "light_luxury"].includes(bg.id),
        );
        break;
      case "gold":
        list = BACKGROUNDS.filter((bg) =>
          ["gold", "gold_obsidian"].includes(bg.id),
        );
        break;
      case "midnight":
        list = BACKGROUNDS.filter((bg) =>
          ["midnight", "forest", "ocean", "midnight_nebula"].includes(bg.id),
        );
        break;
      case "dark":
      default:
        list = BACKGROUNDS.filter((bg) =>
          [
            "ocean",
            "forest",
            "sunset",
            "midnight",
            "gold",
            "dark_neon",
            "gold_obsidian",
            "midnight_nebula",
          ].includes(bg.id),
        );
        break;
    }

    // Sắp xếp: Đã mở khóa trước, Chưa mở khóa sau. Nếu cùng trạng thái, xếp theo levelRequired tăng dần.
    const sorted = list.sort((a, b) => {
      const aLocked = currentLevel < a.levelRequired;
      const bLocked = currentLevel < b.levelRequired;
      if (aLocked !== bLocked) {
        return aLocked ? 1 : -1; // Đã mở khóa (-1) đứng trước Chưa mở khóa (1)
      }
      return a.levelRequired - b.levelRequired; // Sắp xếp theo cấp độ tăng dần
    });

    if (customBgItem) {
      return [customBgItem, ...sorted];
    }
    return sorted;
  })();

  const handleDisplayModeSelect = async (
    modeId: string,
    levelRequired: number,
  ) => {
    if (currentLevel < levelRequired) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setLockDialog({
        visible: true,
        title: t("settings.feature_locked", "Tính năng chưa mở khóa"),
        description: t("settings.display_mode_locked_desc", {
          level: levelRequired,
        }),
        levelRequired,
      });
      return;
    }

    Haptics.selectionAsync();
    await updateDisplayMode(modeId);

    // Auto-select the first available (unlocked) wallpaper for the new mode
    let list = [];
    switch (modeId) {
      case "light":
        list = BACKGROUNDS.filter((bg) =>
          ["light_premium", "light", "gold", "light_luxury"].includes(bg.id),
        );
        break;
      case "gold":
        list = BACKGROUNDS.filter((bg) =>
          ["gold", "gold_obsidian"].includes(bg.id),
        );
        break;
      case "midnight":
        list = BACKGROUNDS.filter((bg) =>
          ["midnight", "forest", "ocean", "midnight_nebula"].includes(bg.id),
        );
        break;
      case "dark":
      default:
        list = BACKGROUNDS.filter((bg) =>
          [
            "ocean",
            "forest",
            "sunset",
            "midnight",
            "gold",
            "dark_neon",
            "gold_obsidian",
            "midnight_nebula",
          ].includes(bg.id),
        );
        break;
    }
    const unlockedBg = list.find((bg) => currentLevel >= bg.levelRequired);
    const firstBgId = unlockedBg ? unlockedBg.id : list[0].id;
    await updateBackgroundImageSetting(firstBgId);
  };

  const handleBackgroundSelect = async (
    bgId: string,
    levelRequired: number,
  ) => {
    if (currentLevel < levelRequired) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setLockDialog({
        visible: true,
        title: t("settings.background_locked_title", "Hình nền chưa mở khóa"),
        description: t("settings.background_locked_desc", {
          level: levelRequired,
        }),
        levelRequired,
      });
      return;
    }

    Haptics.selectionAsync();
    await updateBackgroundImageSetting(bgId);
  };

  const handlePickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert(
          t(
            "settings.camera_permission_required",
            "Vui lòng cho phép quyền truy cập thư viện ảnh để sử dụng tính năng này!",
          ),
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await updateBackgroundImageSetting(uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
    }
  };

  return (
    <ImageBackground
      key={backgroundImageSetting}
      source={getAppBackground(appTheme, backgroundImageSetting)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />

      {/* Header */}
      <View className="px-6 pt-[60px] mb-6">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className={`w-11 h-11 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center mr-4 border border-white/5`}
          >
            <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
          </TouchableOpacity>
          <View>
            <Text className={`${textColor} text-2xl font-black tracking-tight`}>
              {t("settings.appearance", "Giao diện")}
            </Text>
            <Text
              className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
            >
              {t("settings.choose_theme", "Chọn chủ đề hiển thị")}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {/* CHẾ ĐỘ HIỂN THỊ (DISPLAY MODE) */}
        <View className="mb-8">
          <Text
            className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mb-4`}
          >
            {t("settings.display_mode_label", "CHẾ ĐỘ HIỂN THỊ")}
          </Text>

          <View className="flex-row flex-wrap justify-between">
            {DISPLAY_MODES.map((mode) => {
              const isSelected = displayMode === mode.id;
              const isLocked = currentLevel < mode.levelRequired;

              return (
                <TouchableOpacity
                  key={mode.id}
                  disabled={false} // Click to show level required if locked
                  onPress={() =>
                    handleDisplayModeSelect(mode.id, mode.levelRequired)
                  }
                  className={`w-[48%] rounded-[28px] p-3 border-2 mb-4 overflow-hidden relative ${
                    isSelected
                      ? "border-[#06B6D4] bg-black/10"
                      : "border-transparent bg-black/20"
                  } ${isLocked ? "opacity-60" : "opacity-100"}`}
                >
                  <View
                    style={{ backgroundColor: mode.bgColor }}
                    className="h-16 w-full rounded-2xl mb-3 items-center justify-center border border-white/5 relative"
                  >
                    <Text
                      className={`font-black text-xl ${mode.isDarkPreview ? "text-white" : "text-slate-900"}`}
                    >
                      Aa
                    </Text>
                    {isLocked && (
                      <View className="absolute top-1.5 right-1.5 bg-black/60 px-2 py-0.5 rounded-full flex-row items-center gap-1">
                        <Lock size={8} color="#F59E0B" />
                        <Text className="text-[7px] text-[#F59E0B] font-black">
                          Lv. {mode.levelRequired}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className={`${textColor} text-[13px] font-black`}>
                    {mode.title}
                  </Text>
                  <Text
                    className={`${subTextColor} text-[9px] mt-0.5 leading-tight`}
                  >
                    {mode.subtitle}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* CHỦ ĐỀ (THEMES) */}
        {displayMode === "dark" && (
          <View className="mb-8">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mb-4`}
            >
              {t("settings.themes_label", "CHỦ ĐỀ (THEMES)")}
            </Text>

            {THEME_ACCENTS.map((accent) => {
              const isSelected = themeAccent === accent.id;

              return (
                <TouchableOpacity
                  key={accent.id}
                  onPress={async () => {
                    Haptics.selectionAsync();
                    await updateThemeAccent(accent.id);
                  }}
                  className={`w-full rounded-[24px] p-4 flex-row items-center justify-between mb-3 border border-white/5 relative ${
                    isSelected
                      ? "border-[#06B6D4]/60 bg-black/25"
                      : "bg-black/20"
                  }`}
                >
                  <View className="flex-row items-center flex-1 mr-4">
                    <LinearGradient
                      colors={accent.colors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      className="w-11 h-11 rounded-2xl mr-4"
                    />
                    <View className="flex-1">
                      <Text className={`${textColor} text-[14px] font-black`}>
                        {accent.title}
                      </Text>
                      <Text className={`${subTextColor} text-[10px] mt-0.5`}>
                        {accent.subtitle}
                      </Text>
                    </View>
                  </View>

                  {isSelected ? (
                    <View className="w-6 h-6 rounded-full bg-[#06B6D4] items-center justify-center">
                      <Check size={14} color="white" strokeWidth={3} />
                    </View>
                  ) : (
                    <View className="w-6 h-6 rounded-full border border-white/20" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* HÌNH NỀN (BACKGROUND) */}
        <View className="mb-8">
          <Text
            className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mb-4`}
          >
            {t("settings.background_label", "HÌNH NỀN (BACKGROUND)")}
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 20 }}
          >
            {/* Pick Custom Photo Card */}
            <View className="items-center mr-4">
              <TouchableOpacity
                onPress={handlePickImage}
                className={`w-[110px] h-[190px] rounded-[24px] overflow-hidden border-[3px] border-dashed ${
                  isLight
                    ? "border-black/15 bg-black/5"
                    : "border-white/20 bg-white/5"
                } items-center justify-center relative mb-2`}
              >
                <Plus size={24} color="#06B6D4" strokeWidth={3} />
                <Text
                  className={`text-[10px] ${
                    isLight ? "text-slate-900/60" : "text-white/60"
                  } font-black mt-2 text-center px-2`}
                >
                  {t("settings.pick_from_device", "Chọn ảnh...")}
                </Text>
              </TouchableOpacity>
              <Text className={`text-[10px] font-black ${subTextColor}`}>
                {t("settings.custom_photo", "Thiết bị")}
              </Text>
            </View>

            {filteredBackgrounds.map((bg) => {
              const isSelected = backgroundImageSetting === bg.id;
              const isLocked = currentLevel < bg.levelRequired;

              return (
                <View key={bg.id} className="items-center mr-4">
                  <TouchableOpacity
                    onPress={() =>
                      handleBackgroundSelect(bg.id, bg.levelRequired)
                    }
                    className={`w-[110px] h-[190px] rounded-[24px] overflow-hidden border-[3px] relative mb-2 ${
                      isSelected ? "border-[#06B6D4]" : "border-transparent"
                    } ${isLocked ? "opacity-60" : "opacity-100"}`}
                  >
                    <ImageBackground
                      source={bg.source}
                      className="flex-1 justify-end"
                      resizeMode="cover"
                    >
                      {isLocked && (
                        <View className="absolute inset-0 bg-black/60 items-center justify-center">
                          <View className="w-8 h-8 rounded-full bg-black/40 items-center justify-center border border-white/10">
                            <Lock size={14} color="#F59E0B" />
                          </View>
                        </View>
                      )}
                    </ImageBackground>
                  </TouchableOpacity>
                  <Text
                    className={`text-[10px] font-black ${
                      isSelected ? "text-[#06B6D4]" : subTextColor
                    }`}
                  >
                    {bg.title}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>

        {/* Live Miniature Tab Bar Preview and Accent Color Selectors */}
        {displayMode !== "light" && (
          <View className="mt-4">
            {/* Live Miniature Preview */}
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mb-3`}
            >
              {t(
                "settings.preview_tab_bar",
                "Xem trước thanh menu (Live Preview)",
              )}
            </Text>
            <GlassCard
              className="p-3 mb-6 border border-white/5"
              intensity={isLight ? 70 : 20}
              borderRadius={24}
              style={{
                backgroundColor:
                  tabBarBgColor ||
                  (displayMode === "light"
                    ? "rgba(255, 255, 255, 0.9)"
                    : displayMode === "gold"
                      ? "rgba(45, 35, 10, 0.8)"
                      : displayMode === "midnight"
                        ? "rgba(10, 10, 15, 0.9)"
                        : "rgba(15, 23, 42, 0.8)"),
              }}
            >
              <View className="flex-row justify-between items-center w-full px-2">
                <View className="items-center opacity-40">
                  <Home size={18} color={isLight ? "#000000" : "#FFFFFF"} />
                  <View className="w-1 h-1 rounded-full bg-transparent mt-1" />
                </View>
                <View className="items-center opacity-40">
                  <BarChart2
                    size={18}
                    color={isLight ? "#000000" : "#FFFFFF"}
                  />
                  <View className="w-1 h-1 rounded-full bg-transparent mt-1" />
                </View>
                {/* Plus button center */}
                <View
                  style={{ backgroundColor: tabBarColor }}
                  className="w-9 h-9 rounded-full items-center justify-center shadow-md"
                >
                  <Plus size={16} color="white" strokeWidth={3} />
                </View>
                <View className="items-center opacity-40">
                  <Wallet size={18} color={isLight ? "#000000" : "#FFFFFF"} />
                  <View className="w-1 h-1 rounded-full bg-transparent mt-1" />
                </View>
                <View className="items-center">
                  <Settings size={18} color={tabBarColor} />
                  <View
                    style={{ backgroundColor: tabBarColor }}
                    className="w-1.5 h-1.5 rounded-full mt-1 shadow-sm"
                  />
                </View>
              </View>
            </GlassCard>

            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mb-4`}
            >
              {t("settings.tab_bar_color", "Màu nhấn thanh menu")}
            </Text>
            <GlassCard
              className="p-4 border border-white/5"
              intensity={isLight ? 70 : 25}
              borderRadius={28}
            >
              <View className="flex-row flex-wrap justify-between gap-y-3">
                {[
                  {
                    color: "#5B7FFF",
                    title: t("settings.accent_blue", "Xanh nguyên bản"),
                    desc: "Original Blue",
                  },
                  {
                    color: "#6366F1",
                    title: t("settings.accent_indigo", "Xanh Indigo"),
                    desc: "Deep Indigo",
                  },
                  {
                    color: "#A855F7",
                    title: t("settings.accent_purple", "Tím neon"),
                    desc: "Neon Purple",
                  },
                  {
                    color: "#EC4899",
                    title: t("settings.accent_pink", "Hồng hoàng hôn"),
                    desc: "Sunset Pink",
                  },
                  {
                    color: "#EF4444",
                    title: t("settings.accent_red", "Đỏ thẫm"),
                    desc: "Crimson Red",
                  },
                  {
                    color: "#F59E0B",
                    title: t("settings.accent_amber", "Vàng hổ phách"),
                    desc: "Amber Gold",
                  },
                  {
                    color: "#10B981",
                    title: t("settings.accent_emerald", "Xanh lục bảo"),
                    desc: "Emerald Green",
                  },
                  {
                    color: "#06B6D4",
                    title: t("settings.accent_cyan", "Xanh ngọc lục"),
                    desc: "Aurora Cyan",
                  },
                  {
                    color: "#64748B",
                    title: t("settings.accent_slate", "Xám Slate"),
                    desc: "Slate Gray",
                  },
                ].map((item) => {
                  const isSelected = tabBarColor === item.color;
                  return (
                    <TouchableOpacity
                      key={item.color}
                      onPress={() => {
                        updateTabBarColor(item.color);
                        Haptics.selectionAsync();
                      }}
                      className={`w-[48%] h-[60px] rounded-[20px] border flex-row items-center px-3 relative ${
                        isSelected
                          ? "border-[#06B6D4] bg-black/15"
                          : "border-white/5 bg-black/10"
                      }`}
                    >
                      {/* Color Circle Swatch */}
                      <View
                        style={{ backgroundColor: item.color }}
                        className="w-7 h-7 rounded-xl border border-white/10 items-center justify-center mr-2.5 shadow-sm"
                      >
                        {isSelected && (
                          <Check size={12} color="white" strokeWidth={4} />
                        )}
                      </View>
                      <View className="flex-1">
                        <Text
                          className={`${textColor} text-[11px] font-black leading-tight`}
                        >
                          {item.title}
                        </Text>
                        <Text
                          className={`${subTextColor} text-[8px] mt-0.5 uppercase tracking-[0.5px] leading-tight`}
                        >
                          {item.desc}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </GlassCard>
          </View>
        )}

        {/* Menu Background Color Selection */}
        {displayMode !== "light" && (
          <View className="mt-8 mb-4">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mb-4`}
            >
              {t("settings.tab_bar_bg_color", "Màu nền thanh menu")}
            </Text>
            <GlassCard
              className="p-4 border border-white/5"
              intensity={isLight ? 70 : 25}
              borderRadius={28}
            >
              <View className="flex-row flex-wrap justify-between gap-y-3">
                {[
                  {
                    id: "",
                    title: t("settings.bg_default", "Mặc định"),
                    desc: "Theo hệ thống",
                  },
                  {
                    id: "#000000",
                    title: t("settings.bg_pitch_black", "Đen tuyền"),
                    desc: "OLED Pitch Black",
                  },
                  {
                    id: "#0F172A",
                    title: t("settings.bg_navy", "Xanh đại dương"),
                    desc: "Slate Navy",
                  },
                  {
                    id: "#1E293B",
                    title: t("settings.bg_slate_dark", "Xám Slate"),
                    desc: "Midnight Slate",
                  },
                  {
                    id: "#111827",
                    title: t("settings.bg_gray_900", "Tối Carbon"),
                    desc: "Dark Carbon",
                  },
                  {
                    id: "#503E0D",
                    title: t("settings.bg_desert_gold", "Vàng cát"),
                    desc: "Desert Gold",
                  },
                  {
                    id: "#FFFFFF",
                    title: t("settings.bg_pure_white", "Sáng tinh khôi"),
                    desc: "Pure Light",
                  },
                ].map((item) => {
                  const isActive = tabBarBgColor === item.id;
                  const displayColor =
                    item.id === ""
                      ? isLight
                        ? "#F8FAFC"
                        : "#0F172A"
                      : item.id;

                  return (
                    <TouchableOpacity
                      key={item.id || "default"}
                      onPress={() => {
                        updateTabBarBgColor(item.id);
                        Haptics.selectionAsync();
                      }}
                      className={`w-[48%] h-[60px] rounded-[20px] border flex-row items-center px-3 relative ${
                        isActive
                          ? "border-[#06B6D4] bg-black/15"
                          : "border-white/5 bg-black/10"
                      }`}
                    >
                      {/* Color Circle Swatch */}
                      <View
                        style={{ backgroundColor: displayColor }}
                        className="w-7 h-7 rounded-xl border border-white/10 items-center justify-center mr-2.5 shadow-sm"
                      >
                        {isActive && (
                          <Check
                            size={12}
                            color={
                              displayColor === "#FFFFFF" ||
                              displayColor === "#F8FAFC"
                                ? "black"
                                : "white"
                            }
                            strokeWidth={4}
                          />
                        )}
                      </View>
                      <View className="flex-1">
                        <Text
                          className={`${textColor} text-[11px] font-black leading-tight`}
                        >
                          {item.title}
                        </Text>
                        <Text
                          className={`${subTextColor} text-[8px] mt-0.5 uppercase tracking-[0.5px] leading-tight`}
                        >
                          {item.desc}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </GlassCard>
          </View>
        )}
      </ScrollView>

      {/* Lock Dialog */}
      <Dialog
        visible={lockDialog.visible}
        onClose={() => setLockDialog({ ...lockDialog, visible: false })}
        onConfirm={() => setLockDialog({ ...lockDialog, visible: false })}
        title={lockDialog.title}
        description={lockDialog.description}
        confirmLabel={t("settings.understood", "Đã hiểu")}
        hideCancel={true}
        isDanger={false}
        icon={Sparkles}
      />
    </ImageBackground>
  );
}

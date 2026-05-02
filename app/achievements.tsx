import { GlassCard } from "@/components/ui/GlassCard";
import { auth } from "@/lib/firebase";
import { useAchievementStore } from "@/store/useAchievementStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { Award, ChevronLeft, Star, Trophy, Zap } from "lucide-react-native";
import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { useEffect } = React;

export default function AchievementsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { appTheme } = useSettingsStore();
  const {
    text: textColor,
    subText: subTextColor,
    isLight,
    primary,
    secondary,
  } = useThemeColors();

  const { achievements, progress, fetchData } = useAchievementStore();

  useEffect(() => {
    if (!auth.currentUser) {
      router.replace("/(tabs)/settings");
      return;
    }
    fetchData();
  }, [fetchData, router]);

  const XP_FOR_NEXT_LEVEL = (level: number) => level * 100;
  const xpProgress = progress
    ? (progress.experience / XP_FOR_NEXT_LEVEL(progress.level)) * 100
    : 0;

  const renderIcon = (iconName: string, unlocked: boolean) => {
    const color = unlocked ? primary : subTextColor;
    const size = 32;
    const lucideName = iconName?.toLowerCase();

    if (lucideName === "play" || lucideName === "star")
      return (
        <Star
          size={size}
          color={color}
          fill={unlocked ? `${color}40` : "transparent"}
        />
      );
    if (lucideName === "zap")
      return (
        <Zap
          size={size}
          color={color}
          fill={unlocked ? `${color}40` : "transparent"}
        />
      );
    if (lucideName === "trophy")
      return (
        <Trophy
          size={size}
          color={color}
          fill={unlocked ? `${color}40` : "transparent"}
        />
      );
    if (lucideName === "award")
      return (
        <Award
          size={size}
          color={color}
          fill={unlocked ? `${color}40` : "transparent"}
        />
      );

    return (
      <Award
        size={size}
        color={color}
        fill={unlocked ? `${color}40` : "transparent"}
      />
    );
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      style={styles.container}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ChevronLeft size={24} color={isLight ? "#1F2937" : "white"} />
        </TouchableOpacity>
        <Text style={{ color: textColor }} className="text-xl font-black">
          {t("achievements.title", "Thành tựu") as string}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Level & XP Overview Card */}
        <GlassCard
          intensity={isLight ? 80 : 30}
          style={styles.levelCard}
          borderRadius={32}
        >
          <View style={styles.levelHeader}>
            <View style={[styles.levelHexagon, { backgroundColor: primary }]}>
              <Text style={styles.levelBigText}>{progress?.level || 1}</Text>
            </View>
            <View style={styles.levelInfoText}>
              <Text style={{ color: textColor }} className="text-xl font-black">
                {t("achievements.level", { level: progress?.level || 1 })}
              </Text>
              <Text
                style={{ color: subTextColor }}
                className="text-xs font-bold"
              >
                {progress?.experience || 0} /{" "}
                {XP_FOR_NEXT_LEVEL(progress?.level || 1)} XP
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isLight
                  ? "rgba(0,0,0,0.05)"
                  : "rgba(255,255,255,0.05)",
              },
            ]}
          >
            <LinearGradient
              colors={[primary, secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${xpProgress}%` }]}
            />
          </View>
        </GlassCard>

        {/* Badges Grid */}
        <Text
          style={{ color: subTextColor }}
          className="text-[10px] font-black uppercase tracking-[3px] mb-6 ml-4"
        >
          {t("achievements.badge_list") as string}
        </Text>

        <View style={styles.badgeList}>
          {achievements.map((ach: any) => (
            <GlassCard
              key={ach.id}
              intensity={isLight ? 80 : ach.is_unlocked ? 40 : 15}
              style={[
                styles.badgeListItem,
                !ach.is_unlocked && { opacity: 0.8 },
              ]}
              borderRadius={28}
            >
              <View style={styles.badgeItemMain}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: ach.is_unlocked
                        ? `${primary}20`
                        : "rgba(255, 255, 255, 0.05)",
                    },
                  ]}
                >
                  {renderIcon(ach.icon_name || ach.icon, ach.is_unlocked)}
                  {ach.is_unlocked && (
                    <View
                      style={[styles.unlockedSparkle, { borderColor: primary }]}
                    />
                  )}
                </View>

                <View style={styles.badgeTextInfo}>
                  <Text
                    style={{ color: textColor }}
                    className="text-base font-black mb-0.5"
                  >
                    {
                      t(
                        `achievements.items.${ach.id.split("@@")[0]}.title`,
                        ach.title || ach.name,
                      ) as string
                    }
                  </Text>
                  <Text
                    style={{ color: subTextColor }}
                    className="text-[11px] font-bold leading-4 opacity-90"
                  >
                    {
                      t(
                        `achievements.items.${ach.id.split("@@")[0]}.description`,
                        ach.description,
                      ) as string
                    }
                  </Text>
                </View>

                {ach.is_unlocked && (
                  <View
                    style={[
                      styles.rewardPill,
                      { backgroundColor: `${primary}15` },
                    ]}
                  >
                    <Zap size={10} color={primary} fill={primary} />
                    <Text style={[styles.rewardText, { color: primary }]}>
                      +{ach.xp_reward} XP
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.fullWidthProgress}>
                <View
                  style={[
                    styles.largeTrack,
                    {
                      backgroundColor: isLight
                        ? "rgba(0,0,0,0.05)"
                        : "rgba(255,255,255,0.05)",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.largeFill,
                      {
                        backgroundColor: ach.is_unlocked ? "#10B981" : primary,
                        width: `${Math.min(100, ((ach.progress || 0) / ach.criteria_value) * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <View style={styles.progressLabels}>
                  <Text
                    style={[
                      styles.progressStatusText,
                      { color: ach.is_unlocked ? "#10B981" : subTextColor },
                    ]}
                  >
                    {
                      (ach.is_unlocked
                        ? t("achievements.unlocked")
                        : t("achievements.locked")) as string
                    }
                  </Text>
                  <Text
                    style={[styles.progressValueText, { color: textColor }]}
                  >
                    {ach.is_unlocked
                      ? `${ach.criteria_value} / ${ach.criteria_value}`
                      : `${Math.round(ach.progress || 0)} / ${ach.criteria_value}`}
                  </Text>
                </View>
              </View>
            </GlassCard>
          ))}
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { padding: 20, paddingBottom: 100 },
  levelCard: { padding: 24, marginBottom: 32 },
  levelHeader: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  levelHexagon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    transform: [{ rotate: "45deg" }],
    alignItems: "center",
    justifyContent: "center",
  },
  levelBigText: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "900",
    transform: [{ rotate: "-45deg" }],
  },
  levelInfoText: { marginLeft: 20 },
  progressTrack: { height: 10, borderRadius: 5, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 5 },
  badgeList: { paddingHorizontal: 4 },
  badgeListItem: { padding: 16, marginBottom: 16 },
  badgeItemMain: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  unlockedSparkle: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    borderWidth: 1,
  },
  badgeTextInfo: { flex: 1, marginLeft: 16 },
  rewardPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rewardText: { fontSize: 10, fontWeight: "900", marginLeft: 4 },
  fullWidthProgress: { marginTop: 4 },
  largeTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: 6,
  },
  largeFill: { height: "100%", borderRadius: 3 },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressStatusText: {
    fontSize: 9,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  progressValueText: { fontSize: 10, fontWeight: "900" },
});

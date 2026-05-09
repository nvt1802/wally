import { GlassCard } from "@/components/ui/GlassCard";
import { LEVEL_REWARDS } from "@/constants/rewards";
import { auth } from "@/lib/firebase";
import { useAchievementStore } from "@/store/useAchievementStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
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
  const { text, subText, isLight, primary } = useThemeColors();

  const { achievements, progress, fetchData } = useAchievementStore();

  useEffect(() => {
    if (!auth.currentUser) {
      router.replace("/(tabs)/settings");
      return;
    }
    fetchData();
  }, [fetchData, router]);

  // Combine achievements with level badges
  const combinedBadges = React.useMemo(() => {
    const levelBadges = LEVEL_REWARDS.map((r: any) => ({
      id: r.id,
      title: r.name,
      description: r.description,
      icon_name: r.icon,
      is_unlocked: progress?.unlocked_rewards?.includes(r.id) || false,
      progress: progress?.unlocked_rewards?.includes(r.id) ? 1 : 0,
      criteria_value: 1,
      criteria_type: "level",
      xp_reward: 0, // Level rewards don't give XP themselves
      is_level_reward: true,
    }));

    return [
      ...achievements.map((a) => ({ ...a, is_level_reward: false as const })),
      ...levelBadges,
    ];
  }, [achievements, progress]);

  const renderIcon = (iconName: string, unlocked: boolean) => {
    const color = unlocked ? primary : subText;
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
        <Text style={{ color: text }} className="text-xl font-black">
          {t("achievements.badges", "Huy hiệu") as string}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Badges Grid */}
        <View style={styles.badgeList}>
          {combinedBadges.map((ach) => (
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
                  {renderIcon(
                    ach.icon_name || (ach as any).icon,
                    ach.is_unlocked,
                  )}
                  {ach.is_unlocked && (
                    <View
                      style={[styles.unlockedSparkle, { borderColor: primary }]}
                    />
                  )}
                </View>

                <View style={styles.badgeTextInfo}>
                  <Text
                    style={{ color: text }}
                    className="text-base font-black mb-0.5"
                  >
                    {ach.is_level_reward
                      ? ach.title
                      : t(
                          `achievements.items.${ach.id.split("@@")[0]}.title`,
                          ach.title,
                        )}
                  </Text>
                  <Text
                    style={{ color: subText }}
                    className="text-[11px] font-bold leading-4 opacity-90"
                  >
                    {ach.is_level_reward
                      ? ach.description
                      : t(
                          `achievements.items.${ach.id.split("@@")[0]}.description`,
                          ach.description,
                        )}
                  </Text>
                </View>

                {ach.is_unlocked && !ach.is_level_reward && (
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
                {ach.is_unlocked && ach.is_level_reward && (
                  <View
                    style={[
                      styles.rewardPill,
                      { backgroundColor: "#10B98115" },
                    ]}
                  >
                    <Star size={10} color="#10B981" fill="#10B981" />
                    <Text style={[styles.rewardText, { color: "#10B981" }]}>
                      {t("achievements.unlocked", "Đã đạt")}
                    </Text>
                  </View>
                )}
              </View>

              {!ach.is_level_reward && (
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
                          backgroundColor: ach.is_unlocked
                            ? "#10B981"
                            : primary,
                          width: `${Math.min(100, ((ach.progress || 0) / ach.criteria_value) * 100)}%`,
                        },
                      ]}
                    />
                  </View>
                  <View style={styles.progressLabels}>
                    <Text
                      style={[
                        styles.progressStatusText,
                        { color: ach.is_unlocked ? "#10B981" : subText },
                      ]}
                    >
                      {ach.is_unlocked
                        ? t("achievements.unlocked")
                        : t("achievements.locked")}
                    </Text>
                    <Text style={[styles.progressValueText, { color: text }]}>
                      {ach.is_unlocked
                        ? `${ach.criteria_value} / ${ach.criteria_value}`
                        : `${Math.round(ach.progress || 0)} / ${ach.criteria_value}`}
                    </Text>
                  </View>
                </View>
              )}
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

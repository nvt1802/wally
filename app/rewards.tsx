import { GlassCard } from "@/components/ui/GlassCard";
import { LEVEL_REWARDS } from "@/constants/rewards";
import { auth } from "@/lib/firebase";
import { useAchievementStore } from "@/store/useAchievementStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { Stack, useRouter } from "expo-router";
import {
  Award,
  ChevronLeft,
  Crown,
  Lock,
  LucideIcon,
  Moon,
  Package,
  Palette,
  ShieldCheck,
  Star,
  Zap,
} from "lucide-react-native";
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

const iconMap: Record<string, LucideIcon> = {
  award: Award,
  package: Package,
  palette: Palette,
  zap: Zap,
  moon: Moon,
  crown: Crown,
  star: Star,
  "shield-check": ShieldCheck,
};

export default function RewardsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { appTheme } = useSettingsStore();
  const { text, subText, isLight, primary } = useThemeColors();

  const { progress, fetchData } = useAchievementStore();

  useEffect(() => {
    if (!auth.currentUser) {
      router.replace("/(tabs)/settings");
      return;
    }
    fetchData();
  }, [fetchData, router]);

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
          {t("achievements.rewards_title", "Phần thưởng") as string}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.rewardList}>
          {LEVEL_REWARDS.map((reward) => {
            const isUnlocked = progress?.unlocked_rewards?.includes(reward.id);
            const RewardIcon = iconMap[reward.icon] || Award;

            return (
              <GlassCard
                key={reward.id}
                intensity={isLight ? 80 : isUnlocked ? 40 : 10}
                style={[
                  styles.rewardListItem,
                  !isUnlocked && { opacity: 0.7 },
                  isUnlocked && { borderColor: `${primary}30`, borderWidth: 1 },
                ]}
                borderRadius={28}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.rewardIconCircle,
                      {
                        backgroundColor: isUnlocked
                          ? `${primary}20`
                          : "rgba(255,255,255,0.05)",
                      },
                    ]}
                  >
                    <RewardIcon
                      size={22}
                      color={isUnlocked ? primary : subText}
                      fill={isUnlocked ? `${primary}20` : "transparent"}
                    />
                  </View>

                  <View style={styles.headerInfo}>
                    <View style={styles.typeBadgeRow}>
                      <View
                        style={[
                          styles.typePill,
                          {
                            backgroundColor: isLight
                              ? "#F1F5F9"
                              : "rgba(255,255,255,0.06)",
                          },
                        ]}
                      >
                        <Text style={[styles.typeText, { color: subText }]}>
                          {t(
                            `achievements.rewards.type.${reward.type}`,
                            reward.type,
                          ).toUpperCase()}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.levelTagSmall,
                          {
                            backgroundColor: isUnlocked
                              ? `${primary}20`
                              : "rgba(0,0,0,0.1)",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.levelTagText,
                            { color: isUnlocked ? primary : subText },
                          ]}
                        >
                          LVL {reward.level}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.rewardNameText, { color: text }]}>
                      {t(
                        `achievements.rewards.items.${reward.id}.name`,
                        reward.name,
                      )}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.cardBody}>
                  <Text style={[styles.rewardDescText, { color: subText }]}>
                    {t(
                      `achievements.rewards.items.${reward.id}.description`,
                      reward.description,
                    )}
                  </Text>

                  <View style={styles.footerRow}>
                    <View style={styles.statusGroup}>
                      {isUnlocked ? (
                        <View style={styles.unlockedRow}>
                          <View
                            style={[styles.dot, { backgroundColor: "#10B981" }]}
                          />
                          <Text
                            style={[
                              styles.rewardStatusText,
                              { color: "#10B981" },
                            ]}
                          >
                            {t("achievements.claimed", "Đã mở khóa")}
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.lockedRow}>
                          <Lock size={12} color={subText} />
                          <Text
                            style={[
                              styles.rewardStatusText,
                              { color: subText },
                            ]}
                          >
                            {t("profile.locked", "Cần cấp")} {reward.level}
                          </Text>
                        </View>
                      )}
                    </View>

                    {!isUnlocked && progress && (
                      <Text style={[styles.neededText, { color: primary }]}>
                        {reward.level - progress.level}{" "}
                        {t("profile.levels_to_go", "cấp nữa")}
                      </Text>
                    )}
                  </View>
                </View>
              </GlassCard>
            );
          })}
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
  rewardList: {
    paddingHorizontal: 0,
    marginBottom: 32,
  },
  rewardListItem: {
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  rewardIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  headerInfo: {
    flex: 1,
    gap: 4,
  },
  typeBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  typePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  rewardNameText: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  levelTagSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  levelTagText: {
    fontSize: 9,
    fontWeight: "900",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
    marginBottom: 12,
  },
  cardBody: {
    gap: 8,
  },
  rewardDescText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "500",
    opacity: 0.8,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  statusGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  unlockedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  lockedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    opacity: 0.8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  rewardStatusText: {
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  neededText: {
    fontSize: 11,
    fontWeight: "800",
  },
});

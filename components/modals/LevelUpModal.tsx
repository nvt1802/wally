import { useAchievementStore } from "@/store/useAchievementStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useThemeColors } from "@/utils/theme";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import {
  Award,
  Crown,
  LucideIcon,
  Moon,
  Package,
  Palette,
  ShieldCheck,
  Star,
  Trophy,
  Zap,
} from "lucide-react-native";
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");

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

export const LevelUpModal = () => {
  const { t } = useTranslation();
  const { newLevelData, hideLevelUp } = useAchievementStore();
  const { text, subText, primary, secondary, isLight } = useThemeColors();

  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rewardY = useSharedValue(50);
  const rewardOpacity = useSharedValue(0);

  const [visible, setVisible] = React.useState(false);
  const [data, setData] = React.useState(newLevelData);

  useEffect(() => {
    if (newLevelData) {
      setData(newLevelData);
      setVisible(true);
      // Use smoother timing for main entrance
      scale.value = withTiming(1, { duration: 500 });
      opacity.value = withTiming(1, { duration: 400 });

      if (newLevelData.reward) {
        // Faster entrance for rewards
        rewardY.value = withDelay(
          300,
          withSpring(0, { damping: 15, stiffness: 100 }),
        );
        rewardOpacity.value = withDelay(300, withTiming(1, { duration: 400 }));
      }
    } else {
      scale.value = withTiming(0, { duration: 300 });
      opacity.value = withTiming(0, { duration: 300 }, (finished) => {
        if (finished) {
          runOnJS(setVisible)(false);
        }
      });
      rewardY.value = 50;
      rewardOpacity.value = 0;
    }
  }, [newLevelData, opacity, rewardOpacity, rewardY, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const rewardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: rewardY.value }],
    opacity: rewardOpacity.value,
  }));

  if (!visible || !data) return null;

  const RewardIcon = data.reward ? iconMap[data.reward.icon] || Award : Award;

  return (
    <Modal transparent visible={visible} animationType="none">
      <View style={styles.container}>
        <BlurView
          intensity={isLight ? 60 : 40}
          style={StyleSheet.absoluteFill}
          tint={isLight ? "light" : "dark"}
        />

        <Animated.View
          key={data.level}
          style={[
            styles.modalCard,
            {
              backgroundColor: isLight
                ? "rgba(255,255,255,0.95)"
                : "rgba(30,41,59,0.98)",
            },
            animatedStyle,
          ]}
        >
          <LinearGradient
            colors={[primary, secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientHeader}
          >
            <View style={styles.iconContainer}>
              <Trophy size={64} color="white" />
            </View>
          </LinearGradient>

          <View style={styles.content}>
            <Text style={[styles.title, { color: text }]}>
              {t("achievements.level_up", "Thăng cấp!")}
            </Text>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>Level {data.level}</Text>
            </View>

            {data.reward && (
              <Animated.View
                style={[styles.rewardContainer, rewardAnimatedStyle]}
              >
                <View
                  style={[
                    styles.rewardIconBox,
                    {
                      backgroundColor: isLight
                        ? "rgba(0,0,0,0.05)"
                        : "rgba(255,255,255,0.08)",
                    },
                  ]}
                >
                  <RewardIcon size={32} color={primary} />
                </View>
                <View style={styles.rewardInfo}>
                  <Text style={[styles.rewardLabel, { color: subText }]}>
                    {t(
                      "achievements.reward_unlocked",
                      "Đã mở khóa phần thưởng",
                    )}
                  </Text>
                  <Text style={[styles.rewardName, { color: text }]}>
                    {t(
                      `achievements.rewards.items.${data.reward.id}.name`,
                      data.reward.name,
                    )}
                  </Text>
                </View>
              </Animated.View>
            )}

            <Text style={[styles.description, { color: subText }]}>
              {t("achievements.level_up_desc", {
                level: data.level,
                defaultValue: `Bạn đã đạt Cấp độ ${data.level}! Tiếp tục duy trì thói quen để nhận thêm nhiều ưu đãi hấp dẫn nhé.`,
              })}
            </Text>

            <View style={styles.actions}>
              {data.reward?.type === "theme" && (
                <TouchableOpacity
                  style={[styles.primaryButton, { backgroundColor: primary }]}
                  onPress={() => {
                    const { updateTheme } = useSettingsStore.getState();
                    if (data.reward) {
                      updateTheme(data.reward.value as any);
                      hideLevelUp();
                    }
                  }}
                >
                  <Text style={styles.primaryButtonText}>
                    {t("achievements.apply_now", "Sử dụng ngay")}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  data.reward?.type === "theme"
                    ? styles.secondaryButton
                    : styles.closeButton,
                  {
                    backgroundColor:
                      data.reward?.type === "theme" ? "transparent" : primary,
                    marginTop: data.reward?.type === "theme" ? 8 : 0,
                  },
                ]}
                onPress={hideLevelUp}
              >
                <Text
                  style={[
                    data.reward?.type === "theme"
                      ? styles.secondaryButtonText
                      : styles.closeButtonText,
                    {
                      color: data.reward?.type === "theme" ? subText : "white",
                    },
                  ]}
                >
                  {data.reward?.type === "theme"
                    ? t("common.maybe_later", "Để sau")
                    : t("common.awesome", "Tuyệt vời!")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  modalCard: {
    width: width * 0.85,
    borderRadius: 32,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  gradientHeader: {
    height: 160,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.4)",
  },
  content: {
    padding: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 8,
    textAlign: "center",
  },
  levelBadge: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 24,
  },
  levelText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  rewardContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.03)",
    padding: 16,
    borderRadius: 20,
    marginBottom: 24,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  rewardIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardLabel: {
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  rewardName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  description: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 32,
    opacity: 0.8,
  },
  closeButton: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  closeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  actions: {
    width: "100%",
    gap: 8,
  },
  primaryButton: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "white",
    fontSize: 15,
    fontWeight: "900",
  },
  secondaryButton: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "bold",
  },
});

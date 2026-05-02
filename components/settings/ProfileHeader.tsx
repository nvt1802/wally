import { GlassCard } from "@/components/ui/GlassCard";
import { useAchievementStore } from "@/store/useAchievementStore";
import { useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ChevronRight, LogIn, Star, Trophy } from "lucide-react-native";
import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ProfileHeaderProps {
  user: any;
  isSyncing: boolean;
  lastSync: string | null;
  onSync: () => void;
  onLogin: () => void;
  onPressProfile?: () => void;
  onManageDevices?: () => void;
}

export const ProfileHeader = ({
  user,
  isSyncing,
  lastSync,
  onSync,
  onLogin,
  onPressProfile,
  onManageDevices,
}: ProfileHeaderProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    primary,
    secondary,
    text: textColor,
    subText: subTextColor,
    isLight,
  } = useThemeColors();
  const { progress, achievements, fetchData } = useAchievementStore();
  const animatedWidth = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  React.useEffect(() => {
    if (progress) {
      const nextLevelXp = progress.level * 100;
      const percentage = (progress.experience / nextLevelXp) * 100;

      Animated.spring(animatedWidth, {
        toValue: percentage,
        useNativeDriver: false,
        tension: 15,
        friction: 8,
      }).start();
    }
  }, [progress, animatedWidth]);

  const badgeCount = achievements.filter((a) => a.is_unlocked).length;

  const handleProfilePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/profile");
  };

  const nextLevelXp = (progress?.level || 1) * 100;

  if (!user) {
    return (
      <TouchableOpacity
        style={styles.loginCard}
        onPress={onLogin}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={[primary, secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loginGradient}
        >
          <View style={styles.loginContent}>
            <View style={styles.loginIconContainer}>
              <LogIn color="#FFF" size={24} />
            </View>
            <View style={styles.loginTextSection}>
              <Text style={styles.loginTitleText}>
                {t("settings.login_to_sync", "Đăng nhập ngay")}
              </Text>
              <Text style={styles.loginSubText}>
                {t("settings.sync_desc", "Sao lưu dữ liệu an toàn trên Cloud")}
              </Text>
            </View>
            <ChevronRight size={24} color="#FFF" />
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.outerContainer}>
      <GlassCard
        style={styles.mainCard}
        intensity={isLight ? 80 : 30}
        borderRadius={32}
      >
        <TouchableOpacity
          onPress={handleProfilePress}
          activeOpacity={0.9}
          style={styles.topSection}
        >
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <LinearGradient
              colors={[primary, secondary]}
              style={styles.avatarRing}
            >
              {user.photoURL ? (
                <Image
                  source={{ uri: user.photoURL }}
                  style={styles.avatarImage}
                />
              ) : (
                <View
                  style={[
                    styles.avatarPlaceholderInner,
                    { backgroundColor: isLight ? "#F1F5F9" : "#1e1e1e" },
                  ]}
                >
                  <Text style={styles.avatarInitial}>
                    {(user.displayName || user.email || "?")[0].toUpperCase()}
                  </Text>
                </View>
              )}
            </LinearGradient>
            <View
              style={[styles.levelBadgeFloating, { backgroundColor: primary }]}
            >
              <Text style={styles.levelBadgeText}>{progress?.level || 1}</Text>
            </View>
          </View>

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text
              style={[styles.displayName, { color: textColor }]}
              numberOfLines={1}
            >
              {user.displayName || user.email?.split("@")[0]}
            </Text>

            <View style={styles.statsRow}>
              <View
                style={[
                  styles.statPill,
                  {
                    backgroundColor: isLight
                      ? "rgba(0,0,0,0.03)"
                      : "rgba(255,255,255,0.06)",
                  },
                ]}
              >
                <Trophy size={10} color="#F59E0B" />
                <Text style={[styles.statPillText, { color: textColor }]}>
                  {badgeCount}
                </Text>
              </View>

              <View
                style={[
                  styles.statPill,
                  {
                    backgroundColor: isLight
                      ? "rgba(0,0,0,0.03)"
                      : "rgba(255,255,255,0.06)",
                  },
                ]}
              >
                <Star size={10} color={primary} />
                <Text style={[styles.statPillText, { color: textColor }]}>
                  {progress?.experience || 0} XP
                </Text>
              </View>
            </View>
          </View>

          <ChevronRight size={20} color={subTextColor} />
        </TouchableOpacity>

        {/* Progress Bar Section */}
        <View style={styles.progressSection}>
          <View style={styles.xpInfoRow}>
            <Text style={[styles.xpLevelInfo, { color: subTextColor }]}>
              Level Progress
            </Text>
            <Text style={[styles.xpPercentage, { color: primary }]}>
              {Math.round(((progress?.experience || 0) / nextLevelXp) * 100)}%
            </Text>
          </View>
          <View
            style={[
              styles.xpTrack,
              {
                backgroundColor: isLight
                  ? "rgba(0,0,0,0.05)"
                  : "rgba(255,255,255,0.05)",
              },
            ]}
          >
            <Animated.View
              style={[
                styles.xpFill,
                {
                  width: animatedWidth.interpolate({
                    inputRange: [0, 100],
                    outputRange: ["0%", "100%"],
                  }),
                },
              ]}
            >
              <LinearGradient
                colors={[primary, secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
        </View>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    marginBottom: 24,
    marginTop: 8,
  },
  mainCard: {
    padding: 20,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  topSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  avatarSection: {
    position: "relative",
  },
  avatarRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "#0F172A",
  },
  avatarPlaceholderInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#0F172A",
  },
  avatarInitial: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "900",
  },
  levelBadgeFloating: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FFF",
    elevation: 3,
  },
  levelBadgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "900",
  },
  infoSection: {
    flex: 1,
    marginLeft: 16,
    justifyContent: "center",
  },
  displayName: {
    fontSize: 20,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 5,
  },
  statPillText: {
    fontSize: 11,
    fontWeight: "800",
  },
  progressSection: {
    width: "100%",
  },
  xpInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  xpLevelInfo: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  xpPercentage: {
    fontSize: 12,
    fontWeight: "900",
  },
  xpTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  xpFill: {
    height: "100%",
    borderRadius: 4,
  },
  loginCard: {
    borderRadius: 32,
    overflow: "hidden",
    marginTop: 10,
  },
  loginGradient: {
    padding: 24,
  },
  loginContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  loginIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  loginTextSection: {
    flex: 1,
    marginLeft: 16,
  },
  loginTitleText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "900",
  },
  loginSubText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    marginTop: 2,
  },
});

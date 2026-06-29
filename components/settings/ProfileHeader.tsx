import { GlassCard } from "@/components/ui/GlassCard";
import { useAchievementStore } from "@/store/useAchievementStore";
import { useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ChevronRight,
  Cloud,
  Coins,
  Languages,
  LogIn,
  Palette,
  RefreshCw,
  Rocket,
  Star,
  Trophy,
} from "lucide-react-native";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface QuickTileProps {
  icon: any;
  title: string;
  color: string;
  onPress?: () => void;
  isLight: boolean;
  textColor: string;
}

const QuickTile: React.FC<QuickTileProps> = ({
  icon: Icon,
  title,
  color,
  onPress,
  textColor,
}) => (
  <TouchableOpacity
    onPress={onPress}
    className="w-14 items-center py-1"
    activeOpacity={0.75}
  >
    <LinearGradient
      colors={[color + "25", color + "05"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: 38,
        height: 38,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 4,
        borderWidth: 1,
        borderColor: color + "12",
      }}
    >
      <Icon size={18} color={color} />
    </LinearGradient>
    <Text
      className={`${textColor} text-[8px] font-black uppercase tracking-wider text-center`}
      numberOfLines={1}
      style={{ opacity: 0.85 }}
    >
      {title}
    </Text>
  </TouchableOpacity>
);

interface ProfileHeaderProps {
  user: any;
  isSyncing: boolean;
  lastSync: string | null;
  onSync: () => void;
  onLogin: () => void;
  onAction: (action: string) => void;
  onPressProfile?: () => void;
  onManageDevices?: () => void;
}

export const ProfileHeader = ({
  user,
  isSyncing,
  lastSync,
  onSync,
  onLogin,
  onAction,
  onPressProfile,
  onManageDevices,
}: ProfileHeaderProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    primary,
    secondary,
    text,
    subText,
    textColor,
    subTextColor,
    isLight,
  } = useThemeColors();
  const { progress, achievements, fetchData } = useAchievementStore();

  React.useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  const badgeCount = achievements.filter((a) => a.is_unlocked).length;
  const isCloudActionSync = !!user;

  const renderAvatar = (user: any, isLight: boolean) => {
    const avatarBorderColor = isLight
      ? "rgba(15, 23, 42, 0.08)"
      : "rgba(255, 255, 255, 0.12)";
    if (user.photoURL) {
      return (
        <Image
          source={{ uri: user.photoURL }}
          style={[styles.avatarImage, { borderColor: avatarBorderColor }]}
        />
      );
    }
    return (
      <View
        style={[
          styles.avatarPlaceholderInner,
          {
            backgroundColor: isLight ? "#F1F5F9" : "#1e1e1e",
            borderColor: avatarBorderColor,
          },
        ]}
      >
        <Text style={styles.avatarInitial}>
          {(user.displayName || user.email || "?")[0].toUpperCase()}
        </Text>
      </View>
    );
  };

  const getRankDetails = (level: number) => {
    if (level >= 30)
      return {
        name: "Huyền Thoại",
        colors: ["#8B5CF6", "#D946EF"],
        icon: "crown",
      };
    if (level >= 20)
      return {
        name: "Chuyên Gia",
        colors: ["#3B82F6", "#2DD4BF"],
        icon: "zap",
      };
    if (level >= 10)
      return {
        name: "Thành Thạo",
        colors: ["#F59E0B", "#EF4444"],
        icon: "star",
      };
    return {
      name: level >= 2 ? "Tập Sự" : "Thành Viên",
      colors: [primary, secondary],
      icon: level >= 2 ? "award" : null,
    };
  };

  const rank = getRankDetails(progress?.level || 1);

  const handleProfilePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/profile");
  };

  const renderQuickActions = () => (
    <View className="flex-row justify-between mt-1">
      <QuickTile
        icon={Coins}
        title={t("settings.quick_gold")}
        color="#EAB308"
        onPress={() => onAction("gold")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Languages}
        title={t("settings.language")}
        color="#3B82F6"
        onPress={() => onAction("language")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={isCloudActionSync ? RefreshCw : Cloud}
        title={
          isCloudActionSync
            ? isSyncing
              ? t("common.syncing_short", "Đồng bộ...")
              : t("common.sync", "Đồng bộ")
            : t("settings.quick_backup")
        }
        color="#10B981"
        onPress={() => onAction(isCloudActionSync ? "sync" : "backup")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Palette}
        title={t("settings.quick_appearance")}
        color="#F59E0B"
        onPress={() => onAction("theme")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Rocket}
        title={t("settings.quick_update", "Cập nhật")}
        color="#8B5CF6"
        onPress={() => onAction("update")}
        isLight={isLight}
        textColor={textColor}
      />
    </View>
  );

  if (!user) {
    return (
      <View style={styles.outerContainer}>
        <GlassCard
          style={styles.mainCard}
          intensity={isLight ? 80 : 30}
          borderRadius={28}
        >
          {/* Login prompt */}
          <TouchableOpacity
            onPress={onLogin}
            activeOpacity={0.8}
            className="flex-row items-center justify-between"
          >
            <View className="flex-row items-center flex-1 mr-3">
              <LinearGradient
                colors={[primary, secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="w-11 h-11 rounded-2xl items-center justify-center shadow-md shadow-indigo-500/10"
              >
                <LogIn color="#FFF" size={20} />
              </LinearGradient>
              <View className="ml-3.5 flex-1">
                <Text className={`${textColor} text-[15px] font-black`}>
                  {t("settings.login_to_sync", "Đăng nhập ngay")}
                </Text>
                <Text
                  className={`${subTextColor} text-[10px] font-bold mt-0.5 opacity-70`}
                >
                  {t(
                    "settings.sync_desc",
                    "Sao lưu dữ liệu an toàn trên Cloud",
                  )}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={subText} opacity={0.5} />
          </TouchableOpacity>

          {/* Divider */}
          <View
            className="mt-2 mb-2.5 h-[1px] -mx-3"
            style={{
              backgroundColor: isLight
                ? "rgba(0,0,0,0.04)"
                : "rgba(255,255,255,0.05)",
            }}
          />

          {/* Quick Actions */}
          {renderQuickActions()}
        </GlassCard>
      </View>
    );
  }

  const currentXP = progress?.experience || 0;
  const level = progress?.level || 1;
  const nextLevelXP = level * 100;
  const progressPercent = Math.min(100, (currentXP / nextLevelXP) * 100);

  return (
    <View style={styles.outerContainer}>
      <GlassCard
        style={styles.mainCard}
        intensity={isLight ? 80 : 30}
        borderRadius={28}
      >
        <TouchableOpacity onPress={handleProfilePress} activeOpacity={0.9}>
          <View style={styles.topSection}>
            {/* Avatar Section */}
            <View style={styles.avatarSection}>
              {progress?.level && progress.level >= 2 ? (
                <LinearGradient
                  colors={rank.colors as [string, string, ...string[]]}
                  style={styles.avatarRing}
                >
                  {renderAvatar(user, isLight)}
                </LinearGradient>
              ) : (
                <View
                  style={[
                    styles.avatarRingBasic,
                    {
                      borderColor: isLight
                        ? "rgba(0,0,0,0.08)"
                        : "rgba(255,255,255,0.12)",
                    },
                  ]}
                >
                  {renderAvatar(user, isLight)}
                </View>
              )}

              <View
                style={[
                  styles.levelBadgeFloating,
                  {
                    backgroundColor: rank.colors[0],
                    borderColor: isLight ? "#FFF" : "#1E293B",
                  },
                ]}
              >
                <Text style={styles.levelBadgeText}>{level}</Text>
              </View>
            </View>

            {/* Info Section */}
            <View style={styles.infoSection}>
              <Text
                style={[styles.displayName, { color: text }]}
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
                  <Text style={[styles.statPillText, { color: text }]}>
                    {badgeCount} {t("settings.achievements", "Thành tựu")}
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
                  <Text style={[styles.statPillText, { color: text }]}>
                    {rank.name}
                  </Text>
                </View>
              </View>
            </View>

            <ChevronRight size={18} color={subText} />
          </View>

          {/* Level Progress Bar */}
          <View
            className="mt-2.5 pt-2 border-t"
            style={{
              borderTopColor: isLight
                ? "rgba(0,0,0,0.04)"
                : "rgba(255,255,255,0.05)",
            }}
          >
            <View className="flex-row justify-between items-center mb-0.5">
              <Text
                className={`${subTextColor} text-[8px] font-black uppercase tracking-[1px]`}
              >
                {t("dashboard.level_progress", "Tiến độ cấp độ")}
              </Text>
              <Text className={`${textColor} text-[8.5px] font-extrabold`}>
                {currentXP} / {nextLevelXP} XP
              </Text>
            </View>
            <View
              className={`h-1 w-full rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} overflow-hidden`}
            >
              <LinearGradient
                colors={rank.colors as [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                className="h-full rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </View>
          </View>
        </TouchableOpacity>

        {/* Divider */}
        <View
          className="mt-2 mb-2.5 h-[1px] -mx-3"
          style={{
            backgroundColor: isLight
              ? "rgba(0,0,0,0.04)"
              : "rgba(255,255,255,0.05)",
          }}
        />

        {/* Quick Actions */}
        {renderQuickActions()}
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    marginBottom: 12,
    marginTop: 2,
  },
  mainCard: {
    paddingTop: 12,
    paddingBottom: 8,
    paddingHorizontal: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  topSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarSection: {
    position: "relative",
  },
  avatarRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    padding: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarRingBasic: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
  },
  avatarPlaceholderInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  avatarInitial: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "900",
  },
  levelBadgeFloating: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    elevation: 3,
  },
  levelBadgeText: {
    color: "#FFF",
    fontSize: 9,
    fontWeight: "900",
  },
  infoSection: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  displayName: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  statPillText: {
    fontSize: 10,
    fontWeight: "800",
  },
});

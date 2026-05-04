import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { clearDb } from "@/db/client";
import { seedData } from "@/db/seeds";
import { auth } from "@/lib/firebase";
import { DeviceInfo, DeviceService } from "@/services/DeviceService";
import { SyncService } from "@/services/SyncService";
import { useAuthStore } from "@/store/useAuthStore";
import { useSecurityStore } from "@/store/useSecurityStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as Device from "expo-device";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import {
  Award,
  ChevronLeft,
  Cloud,
  Crown,
  Edit3,
  LogOut,
  PieChart,
  PlusCircle,
  RefreshCw,
  Smartphone,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useAchievementStore } from "@/store/useAchievementStore";

export default function ProfileScreen() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { logout } = useAuthStore();
  const { appTheme } = useSettingsStore();
  const {
    text: textColor,
    subText: subTextColor,
    isLight,
    primary,
    secondary,
  } = useThemeColors();

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [rotation] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));
  const { progress, achievements, fetchData } = useAchievementStore();
  const [isLogoutDialogVisible, setIsLogoutDialogVisible] = useState(false);
  const [devices, setDevices] = useState<DeviceInfo[]>([]);

  const user = auth.currentUser;
  const unlockedBadges = achievements.filter((a) => a.is_unlocked);

  const renderAvatar = (user: any, isLight: boolean) => {
    if (user?.photoURL) {
      return (
        <Image
          source={{ uri: user.photoURL }}
          style={styles.avatarImage}
        />
      );
    }
    return (
      <View
        style={[
          styles.avatarPlaceholder,
          { backgroundColor: isLight ? "#F1F5F9" : "#1e1e1e" },
        ]}
      >
        <Text style={styles.avatarInitial}>
          {(user?.displayName || user?.email || "?")[0].toUpperCase()}
        </Text>
      </View>
    );
  };

  const handleLogout = () => {
    setIsLogoutDialogVisible(true);
  };

  const confirmLogout = async () => {
    setIsLogoutDialogVisible(false);
    const { resetSecurity } = useSecurityStore.getState();
    try {
      if (Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
        const { GoogleSignin } =
          await import("@react-native-google-signin/google-signin");
        await GoogleSignin.signOut();
      }

      // Clear DB and Sync status
      await clearDb();
      await seedData();

      // Clear all sync-related keys for all wallets
      const keys = await AsyncStorage.getAllKeys();
      const syncKeys = keys.filter((k) => k.startsWith("@last_sync_time"));
      await AsyncStorage.multiRemove(syncKeys);

      await resetSecurity();
      logout();
      router.replace("/"); // Back to home (index.tsx)
    } catch (error) {
      console.error("Logout error:", error);
      // Fallback logout if something fails
      logout();
    }
  };

  const loadData = useCallback(async () => {
    // Load Sync Status
    const uid = auth.currentUser?.uid;
    if (uid) {
      const personalSyncKey = `@last_sync_time_${uid}`;
      const time = await AsyncStorage.getItem(personalSyncKey);
      if (time) {
        const date = new Date(time);
        setLastSync(
          date.toLocaleString(i18n.language === "vi" ? "vi-VN" : "en-US"),
        );
      } else {
        setLastSync(null);
      }
    }

    // Load Achievement Progress via Store
    fetchData().catch(console.error);

    // Load Devices
    DeviceService.getLoggedDevices().then(setDevices).catch(console.error);
  }, [i18n.language, fetchData]);

  useEffect(() => {
    if (!user) {
      router.replace("/(tabs)/settings");
      return;
    }
    loadData();
  }, [user, loadData, router]);

  useEffect(() => {
    if (progress?.level && progress.level >= 20) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [progress?.level, pulseAnim]);

  const startRotation = () => {
    rotation.setValue(0);
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ).start();
  };

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    startRotation();
    try {
      await SyncService.sync(true);
      await loadData();
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      setIsSyncing(false);
      rotation.stopAnimation();
    }
  };

  const rotateData = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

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
      icon: level >= 2 ? "award" : null 
    };
  };

  const rank = getRankDetails(progress?.level || 1);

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
          {t("profile.title")}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Identity Card */}
        <GlassCard
          intensity={isLight ? 80 : 30}
          style={styles.identityCard}
          borderRadius={36}
        >
          <View style={styles.identityTopRow}>
            <View style={styles.avatarContainer}>
              <Animated.View
                style={[
                  styles.avatarEffectWrapper,
                  {
                    transform: [{ scale: pulseAnim }],
                    opacity: progress?.level && progress.level >= 20 ? 0.6 : 0,
                    backgroundColor: rank.colors[0],
                    shadowColor: rank.colors[0],
                    shadowRadius: progress?.level && progress.level >= 30 ? 20 : 10,
                    shadowOpacity: 0.8,
                  }
                ]}
              />
              {progress?.level && progress.level >= 2 ? (
                <LinearGradient
                  colors={rank.colors as [string, string, ...string[]]}
                  style={[
                    styles.avatarRing,
                    progress?.level >= 10 && {
                      shadowColor: rank.colors[0],
                      shadowOffset: { width: 0, height: 0 },
                      shadowOpacity: 0.5,
                      shadowRadius: 10,
                      elevation: 10,
                    }
                  ]}
                >
                  {renderAvatar(user, isLight)}
                </LinearGradient>
              ) : (
                <View style={[styles.avatarRingBasic, { borderColor: isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.12)" }]}>
                  {renderAvatar(user, isLight)}
                </View>
              )}


              {/* Level Badge Overlay (Bottom Right) */}
              <View
                style={[
                  styles.levelOverlay,
                  { backgroundColor: rank.colors[0] },
                ]}
              >
                <Text style={styles.levelOverlayText}>
                  {progress?.level || 1}
                </Text>
              </View>
            </View>

            <View style={styles.identityInfo}>
              <View style={styles.nameRow}>
                <Text
                  style={[styles.profileName, { color: textColor }]}
                  numberOfLines={1}
                >
                  {user?.displayName || user?.email?.split("@")[0]}
                </Text>
              </View>

              <Text
                style={[
                  styles.profileEmail,
                  { color: subTextColor },
                ]}
                numberOfLines={1}
              >
                {user?.email}
              </Text>
            </View>
          </View>

          {/* Level Progress Bar */}
          <View style={styles.levelProgressSection}>
            <View style={styles.levelLabels}>
              <View style={styles.xpLabelGroup}>
                <Zap size={10} color={primary} fill={primary} />
                <Text style={[styles.xpText, { color: textColor }]}>
                  {progress?.experience || 0}
                  <Text style={{ color: subTextColor, fontWeight: "500" }}>
                    {" "}
                    / {(progress?.level || 1) * 100} XP
                  </Text>
                </Text>
              </View>
              <Text style={[styles.xpPercent, { color: primary }]}>
                {Math.round(
                  ((progress?.experience || 0) /
                    ((progress?.level || 1) * 100)) *
                    100,
                )}
                %
              </Text>
            </View>
            <View
              style={[
                styles.progressBarTrack,
                {
                  backgroundColor: isLight
                    ? "rgba(0,0,0,0.05)"
                    : "rgba(255,255,255,0.08)",
                },
              ]}
            >
              <LinearGradient
                colors={[primary, secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(100, ((progress?.experience || 0) / ((progress?.level || 1) * 100)) * 100)}%`,
                  },
                ]}
              >
                <View style={styles.progressBarGlow} />
              </LinearGradient>
            </View>
          </View>
        </GlassCard>

        {/* Cloud Sync Section */}
        <Text
          style={{ color: subTextColor }}
          className="text-[10px] font-black uppercase tracking-[3px] mb-4 ml-4"
        >
          {t("profile.cloud_status") as string}
        </Text>
        <GlassCard
          intensity={isLight ? 70 : 25}
          style={styles.syncCard}
          borderRadius={32}
        >
          <View style={styles.syncHeader}>
            <View
              style={[styles.syncIconBox, { backgroundColor: `${primary}15` }]}
            >
              <Cloud size={24} color={primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={{ color: textColor }} className="text-lg font-black">
                {
                  (isSyncing
                    ? t("profile.syncing")
                    : t("profile.cloud_connected")) as string
                }
              </Text>
              <Text
                style={{ color: subTextColor }}
                className="text-[11px] font-medium"
              >
                {
                  (lastSync
                    ? t("profile.last_sync", { time: lastSync })
                    : t("profile.never_synced")) as string
                }
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleSync}
              disabled={isSyncing}
              style={[styles.syncActionBtn, { backgroundColor: primary }]}
            >
              <Animated.View style={{ transform: [{ rotate: rotateData }] }}>
                <RefreshCw size={20} color="#FFF" />
              </Animated.View>
            </TouchableOpacity>
          </View>

          <View style={styles.miniDivider} />

          <View className="gap-4">
            {devices.map((device) => (
              <View key={device.id} style={styles.deviceRow}>
                <Smartphone
                  size={16}
                  color={device.isCurrent ? primary : subTextColor}
                />
                <View className="flex-1 ml-3">
                  <Text
                    style={{ color: textColor }}
                    className="text-xs font-bold"
                  >
                    {device.name}{" "}
                    {device.isCurrent && `(${t("profile.this_device")})`}
                  </Text>
                  <Text style={{ color: subTextColor }} className="text-[10px]">
                    {device.model} • {device.os}
                  </Text>
                </View>
                {device.isCurrent && (
                  <View style={styles.activePill}>
                    <Text style={styles.activePillText}>
                      {t("profile.online")}
                    </Text>
                  </View>
                )}
              </View>
            ))}

            {devices.length === 0 && (
              <View style={styles.deviceRow}>
                <Smartphone size={16} color={subTextColor} />
                <Text
                  style={{ color: textColor }}
                  className="text-xs font-bold ml-2 flex-1"
                >
                  {Device.deviceName || t("profile.this_device")}
                </Text>
                <View style={styles.activePill}>
                  <Text style={styles.activePillText}>
                    {t("profile.online")}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </GlassCard>

        {/* Gamification Navigation */}
        <View style={styles.gamificationRow}>
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => router.push("/badges")}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={isLight ? ["#FFF", "#F3F4F6"] : ["#1E293B", "#0F172A"]}
              style={styles.navCardGradient}
            >
              <GlassCard
                intensity={isLight ? 40 : 10}
                style={[
                  styles.navCard,
                  {
                    borderWidth: 1,
                    borderColor: isLight
                      ? "rgba(255,255,255,0.8)"
                      : "rgba(255,255,255,0.05)",
                  },
                ]}
                borderRadius={28}
              >
                <View style={styles.navCardInner}>
                  <View
                    style={[
                      styles.navIconBox,
                      {
                        backgroundColor: "#F59E0B20",
                        shadowColor: "#F59E0B",
                        shadowRadius: 15,
                        shadowOpacity: 0.3,
                      },
                    ]}
                  >
                    <Trophy size={26} color="#F59E0B" fill="#F59E0B30" />
                  </View>
                  <View style={styles.navCardContent}>
                    <Text style={[styles.navCardTitle, { color: textColor }]}>
                      {t("achievements.badges", "Huy hiệu")}
                    </Text>
                    <View style={styles.navCardBadge}>
                      <Text
                        style={[styles.navCardBadgeText, { color: "#F59E0B" }]}
                      >
                        {unlockedBadges.length} {t("profile.earned", "đã đạt")}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.navCardDecor}>
                  <Trophy size={80} color="#F59E0B" style={styles.decorIcon} />
                </View>
              </GlassCard>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={() => router.push("/rewards")}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={isLight ? ["#FFF", "#F3F4F6"] : ["#1E293B", "#0F172A"]}
              style={styles.navCardGradient}
            >
              <GlassCard
                intensity={isLight ? 40 : 10}
                style={[
                  styles.navCard,
                  {
                    borderWidth: 1,
                    borderColor: isLight
                      ? "rgba(255,255,255,0.8)"
                      : "rgba(255,255,255,0.05)",
                  },
                ]}
                borderRadius={28}
              >
                <View style={styles.navCardInner}>
                  <View
                    style={[
                      styles.navIconBox,
                      {
                        backgroundColor: `${primary}20`,
                        shadowColor: primary,
                        shadowRadius: 15,
                        shadowOpacity: 0.3,
                      },
                    ]}
                  >
                    <Award size={26} color={primary} fill={`${primary}30`} />
                  </View>
                  <View style={styles.navCardContent}>
                    <Text style={[styles.navCardTitle, { color: textColor }]}>
                      {t("achievements.rewards_title", "Phần thưởng")}
                    </Text>
                    <View style={styles.navCardBadge}>
                      <Text
                        style={[styles.navCardBadgeText, { color: primary }]}
                      >
                        {t("profile.view_roadmap", "Lộ trình")}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.navCardDecor}>
                  <Award size={80} color={primary} style={styles.decorIcon} />
                </View>
              </GlassCard>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* How to Level Up Section */}
        <View style={styles.sectionHeader}>
          <Text
            style={{ color: subTextColor }}
            className="text-[10px] font-black uppercase tracking-[3px]"
          >
            {t("profile.how_to_level_up")}
          </Text>
        </View>

        <GlassCard
          intensity={isLight ? 70 : 25}
          style={styles.xpInfoCard}
          borderRadius={32}
        >
          <View style={styles.xpInfoList}>
            {[
              { label: t("profile.xp_target"), xp: "+100 XP", icon: "Target" },
              {
                label: t("profile.xp_badge"),
                xp: "50 - 1000 XP",
                icon: "Award",
              },
              {
                label: t("profile.xp_savings"),
                xp: "+50 XP",
                icon: "PieChart",
              },
              {
                label: t("profile.xp_account"),
                xp: "+30 XP",
                icon: "PlusCircle",
              },
              {
                label: t("profile.xp_transaction"),
                xp: "+10 XP + 1 XP/10k",
                icon: "Edit3",
              },
            ].map((item, index) => (
              <View key={index} style={styles.xpItem}>
                <View
                  style={[
                    styles.xpIconBox,
                    {
                      backgroundColor: isLight
                        ? "rgba(0,0,0,0.05)"
                        : "rgba(255,255,255,0.05)",
                    },
                  ]}
                >
                  {item.icon === "Target" && (
                    <Target size={16} color={primary} />
                  )}
                  {item.icon === "Award" && <Award size={16} color={primary} />}
                  {item.icon === "PieChart" && (
                    <PieChart size={16} color={primary} />
                  )}
                  {item.icon === "PlusCircle" && (
                    <PlusCircle size={16} color={primary} />
                  )}
                  {item.icon === "Edit3" && <Edit3 size={16} color={primary} />}
                </View>
                <Text style={[styles.xpLabel, { color: textColor }]}>
                  {item.label}
                </Text>
                <Text style={[styles.xpValue, { color: primary }]}>
                  {item.xp}
                </Text>
              </View>
            ))}
          </View>
        </GlassCard>

        {/* Level Progression Info */}
        <View style={styles.sectionHeader}>
          <Text
            style={{ color: subTextColor }}
            className="text-[10px] font-black uppercase tracking-[3px]"
          >
            {t("profile.level_milestones", "Bảng yêu cầu XP")}
          </Text>
        </View>

        <GlassCard
          intensity={isLight ? 70 : 25}
          style={styles.xpInfoCard}
          borderRadius={32}
        >
          <View style={styles.milestoneList}>
            {[1, 2, 3, 4, 5, 10, 20, 50].map((lvl) => (
              <View key={lvl} style={styles.milestoneItem}>
                <View
                  style={[
                    styles.milestoneLvlPill,
                    {
                      backgroundColor: isLight
                        ? "#F1F5F9"
                        : "rgba(255,255,255,0.06)",
                    },
                  ]}
                >
                  <Text style={[styles.milestoneLvlText, { color: textColor }]}>
                    Lvl {lvl}
                  </Text>
                </View>
                <View style={styles.milestoneConnector} />
                <Text style={[styles.milestoneXpText, { color: primary }]}>
                  {lvl * 100} XP
                </Text>
              </View>
            ))}
            <Text style={[styles.milestoneNote, { color: subTextColor }]}>
              *{" "}
              {t(
                "profile.xp_formula_note",
                "Mỗi cấp độ yêu cầu thêm 100 XP so với cấp trước.",
              )}
            </Text>
          </View>
        </GlassCard>
        {/* Account Actions */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>{t("settings.logout")}</Text>
        </TouchableOpacity>

        <Dialog
          visible={isLogoutDialogVisible}
          onClose={() => setIsLogoutDialogVisible(false)}
          onConfirm={confirmLogout}
          title={t("settings.logout_confirm_title", "Đăng xuất")}
          description={t(
            "settings.logout_confirm_desc",
            "Bạn có chắc chắn muốn đăng xuất? Dữ liệu chưa đồng bộ có thể bị mất.",
          )}
          confirmLabel={t("settings.logout", "Đăng xuất")}
          isDanger={true}
          icon={LogOut}
        />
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
  scrollContent: { padding: 20, paddingBottom: 60 },
  identityCard: { padding: 20, marginBottom: 24 },
  identityTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarContainer: {
    position: "relative",
    width: 80,
    height: 80,
  },
  avatarEffectWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 45,
    zIndex: -1,
  },
  avatarRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    padding: 2,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  avatarRingBasic: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: "#0F172A",
  },
  avatarPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#0F172A",
  },
  avatarInitial: { color: "#FFF", fontSize: 28, fontWeight: "900" },
  levelFloating: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
  },
  rankIconOverlay: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2.5,
    borderColor: "#FFF",
    zIndex: 11,
    elevation: 5,
  },
  levelOverlay: {
    position: "absolute",
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFF",
    zIndex: 10,
    elevation: 4,
  },
  levelOverlayText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "900",
  },
  rankBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  rankText: {
    color: "#FFF",
    fontSize: 9,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  identityInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: "center",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 13,
    fontWeight: "500",
    opacity: 0.5,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  levelBadge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  levelBadgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  levelProgressSection: {
    marginBottom: 0,
    paddingHorizontal: 4,
  },
  levelLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  xpLabelGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  xpText: {
    fontSize: 12,
    fontWeight: "800",
  },
  xpPercent: {
    fontSize: 12,
    fontWeight: "900",
  },
  progressBarTrack: {
    height: 10,
    borderRadius: 6,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 6,
    position: "relative",
  },
  progressBarGlow: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 20,
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.3)",
    opacity: 0.5,
  },

  gamificationRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 32,
  },
  navCard: {
    padding: 20,
    minHeight: 160,
    flex: 1,
    overflow: "hidden",
  },
  navCardGradient: {
    borderRadius: 28,
    flex: 1,
  },
  navCardInner: {
    flex: 1,
    zIndex: 2,
    justifyContent: "space-between",
  },
  navIconBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
  navCardContent: {
    gap: 4,
  },
  navCardTitle: {
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  navCardBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  navCardBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  navCardDecor: {
    position: "absolute",
    bottom: -20,
    right: -20,
    opacity: 0.05,
    zIndex: 1,
    transform: [{ rotate: "15deg" }],
  },
  decorIcon: {
    opacity: 1,
  },
  syncCard: { padding: 20, marginBottom: 32 },
  syncHeader: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  syncIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  syncActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  miniDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: 16,
  },
  deviceRow: { flexDirection: "row", alignItems: "center" },
  activePill: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  activePillText: { color: "#10B981", fontSize: 10, fontWeight: "bold" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  badgeSummaryCard: { padding: 20, marginBottom: 32 },
  badgeListMini: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  badgeIconSmall: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  moreBadgesCount: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 6,
  },
  moreBadgesText: { color: "#FFF", fontSize: 12, fontWeight: "bold" },
  achievementsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 20,
    gap: 8,
  },
  achievementsBtnText: { fontWeight: "bold", fontSize: 14 },
  xpInfoCard: {
    padding: 20,
    marginBottom: 32,
  },
  xpInfoList: {
    gap: 16,
  },
  milestoneList: {
    gap: 10,
  },
  milestoneItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  milestoneLvlPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    minWidth: 60,
    alignItems: "center",
  },
  milestoneLvlText: {
    fontSize: 12,
    fontWeight: "900",
  },
  milestoneConnector: {
    flex: 1,
    height: 1,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 16,
    opacity: 0.5,
  },
  milestoneXpText: {
    fontSize: 13,
    fontWeight: "900",
  },
  milestoneNote: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 12,
    textAlign: "center",
    fontStyle: "italic",
    opacity: 0.7,
  },
  xpItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  xpIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  xpLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  xpValue: {
    fontSize: 13,
    fontWeight: "800",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 12,
  },
  logoutText: { color: "#EF4444", fontWeight: "bold", fontSize: 15 },
});

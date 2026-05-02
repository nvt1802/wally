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
  ChevronRight,
  Cloud,
  Edit3,
  LogOut,
  PieChart,
  PlusCircle,
  RefreshCw,
  Smartphone,
  Target,
  Trophy,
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
  const { progress, achievements, fetchData } = useAchievementStore();
  const [isLogoutDialogVisible, setIsLogoutDialogVisible] = useState(false);
  const [devices, setDevices] = useState<DeviceInfo[]>([]);

  const user = auth.currentUser;
  const unlockedBadges = achievements.filter((a) => a.is_unlocked);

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
      const syncKeys = keys.filter(k => k.startsWith("@last_sync_time"));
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
    const time = await AsyncStorage.getItem("@last_sync_time");
    if (time) {
      const date = new Date(time);
      setLastSync(
        date.toLocaleString(i18n.language === "vi" ? "vi-VN" : "en-US"),
      );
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
              <LinearGradient
                colors={[primary, secondary]}
                style={styles.avatarRing}
              >
                {user?.photoURL ? (
                  <Image
                    source={{ uri: user.photoURL }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <View
                    style={[
                      styles.avatarPlaceholder,
                      { backgroundColor: isLight ? "#F1F5F9" : "#1e1e1e" },
                    ]}
                  >
                    <Text style={styles.avatarInitial}>
                      {(user?.displayName ||
                        user?.email ||
                        "?")[0].toUpperCase()}
                    </Text>
                  </View>
                )}
              </LinearGradient>
              <View
                style={[styles.levelFloating, { backgroundColor: primary }]}
              >
                <Text style={styles.levelText}>{progress?.level || 1}</Text>
              </View>
            </View>

            <View style={styles.identityInfo}>
              <Text
                style={[styles.profileName, { color: textColor }]}
                numberOfLines={1}
              >
                {user?.displayName || user?.email?.split("@")[0]}
              </Text>
              <Text
                style={[styles.profileEmail, { color: subTextColor }]}
                numberOfLines={1}
              >
                {user?.email}
              </Text>
            </View>
          </View>

          <View style={styles.quickStatsRow}>
            <View style={styles.quickStatItem}>
              <Text style={{ color: textColor }} className="text-lg font-black">
                {progress?.experience || 0}
              </Text>
              <Text
                style={{ color: subTextColor }}
                className="text-[10px] font-bold uppercase tracking-wider"
              >
                {t("profile.xp_earned") as string}
              </Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStatItem}>
              <Text style={{ color: textColor }} className="text-lg font-black">
                {unlockedBadges.length}
              </Text>
              <Text
                style={{ color: subTextColor }}
                className="text-[10px] font-bold uppercase tracking-wider"
              >
                {t("profile.badges") as string}
              </Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStatItem}>
              <Text style={{ color: textColor }} className="text-lg font-black">
                {progress?.checkin_streak || 0}
              </Text>
              <Text
                style={{ color: subTextColor }}
                className="text-[10px] font-bold uppercase tracking-wider"
              >
                {t("profile.streak") as string}
              </Text>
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

        {/* Achievements Summary Section */}
        <View style={styles.sectionHeader}>
          <Text
            style={{ color: subTextColor }}
            className="text-[10px] font-black uppercase tracking-[3px]"
          >
            {t("achievements.title", "Thành tựu")}
          </Text>
          <TouchableOpacity onPress={() => router.push("/achievements")}>
            <Text style={{ color: primary, fontSize: 12, fontWeight: "bold" }}>
              {t("dashboard.view_all")}
            </Text>
          </TouchableOpacity>
        </View>

        <GlassCard
          intensity={isLight ? 70 : 25}
          style={styles.badgeSummaryCard}
          borderRadius={32}
        >
          <View style={styles.badgeListMini}>
            {achievements.slice(0, 4).map((ach) => (
              <View
                key={ach.id}
                style={[
                  styles.badgeIconSmall,
                  !ach.is_unlocked && { opacity: 0.3 },
                ]}
              >
                <Trophy
                  size={20}
                  color={ach.is_unlocked ? "#F59E0B" : subTextColor}
                />
              </View>
            ))}
            {achievements.length > 4 && (
              <View style={styles.moreBadgesCount}>
                <Text style={styles.moreBadgesText}>
                  +{achievements.length - 4}
                </Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            style={[
              styles.achievementsBtn,
              { backgroundColor: isLight ? "#F1F5F9" : "#1e1e1e" },
            ]}
            onPress={() => router.push("/achievements")}
          >
            <Text style={[styles.achievementsBtnText, { color: textColor }]}>
              {t("profile.view_badges")}
            </Text>
            <ChevronRight size={16} color={textColor} />
          </TouchableOpacity>
        </GlassCard>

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
                xp: "+10 XP",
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
        {/* Account Actions */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>{t("profile.logout")}</Text>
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
          confirmLabel={t("auth.logout", "Đăng xuất")}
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
  identityCard: { padding: 20, marginBottom: 32 },
  identityTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  avatarContainer: {
    position: "relative",
    width: 80,
    height: 80,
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
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#FFF",
    zIndex: 10,
    elevation: 3,
  },
  levelText: { color: "#FFF", fontSize: 10, fontWeight: "bold" },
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
    fontWeight: "bold",
    opacity: 0.8,
  },
  quickStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
    paddingTop: 20,
  },
  quickStatItem: { alignItems: "center" },
  quickStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(255,255,255,0.1)",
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

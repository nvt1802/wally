import { PinScreen } from "@/components/security/PinScreen";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { auth } from "@/lib/firebase";
import { SyncService } from "@/services/SyncService";
import { useAuthStore } from "@/store/useAuthStore";
import { useSecurityStore } from "@/store/useSecurityStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as FileSystem from "expo-file-system/legacy";
import { useFocusEffect, useRouter } from "expo-router";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import {
  AlertCircle,
  Bell,
  Brain,
  CheckCircle2,
  Database,
  HandCoins,
  Info,
  Lock,
  Menu,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react-native";

import { UpdateModal } from "@/components/modals/UpdateModal";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { checkForUpdates, UpdateConfig } from "@/services/UpdateService";

import { ProfileHeader } from "@/components/settings/ProfileHeader";
import { QuickActions } from "@/components/settings/QuickActions";
import { SettingsListItem } from "@/components/settings/SettingsListItem";

import { useCallback, useEffect, useState } from "react";
import {
  ImageBackground,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";

import { formatCurrency, formatCurrencyInput } from "@/utils/format";
import { useTranslation } from "react-i18next";

export default function SettingsScreen() {
  const router = useRouter();
  const {
    appTheme,
    fetchSettings,
    dailySpendingLimit,
    updateDailySpendingLimit,
    autoFocusAmount,
    updateAutoFocusAmount,
    showFloatingAI,
    updateShowFloatingAI,
  } = useSettingsStore();
  const {
    textColor,
    subTextColor,
    isLight,
    text,
    subText,
    borderColor,
    primary,
    backgroundImageSetting,
  } = useThemeColors();

  const { user, setUser } = useAuthStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  // Generic Info Dialog State
  const [infoDialog, setInfoDialog] = useState({
    visible: false,
    title: "",
    description: "",
    type: "info" as "info" | "success" | "warning",
  });

  const [limitDialogVisible, setLimitDialogVisible] = useState(false);
  const [tempLimit, setTempLimit] = useState("");

  const {
    isPinEnabled,
    setPinEnabled,
    savePin,
    isBiometricSupported,
    isBiometricEnabled,
    setBiometricEnabled,
    authenticateBiometric,
  } = useSecurityStore();
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinMode, setPinMode] = useState<"set" | "verify">("set");

  const [updateConfig, setUpdateConfig] = useState<UpdateConfig | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  const { t, i18n } = useTranslation();

  const handleCheckUpdate = async () => {
    Haptics.selectionAsync();
    setIsCheckingUpdate(true);
    try {
      const config = await checkForUpdates();
      if (config && config.hasUpdate) {
        setUpdateConfig(config);
      } else {
        showInfo(
          t("settings.update_title", "Cập nhật"),
          t("settings.up_to_date", "Ứng dụng của bạn đã ở phiên bản mới nhất."),
          "success",
        );
      }
    } catch (error) {
      console.error("Check update error:", error);
      showInfo(
        t("common.error"),
        t("settings.update_error", "Không thể kiểm tra cập nhật lúc này."),
        "warning",
      );
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const [dbSize, setDbSize] = useState("0 B");

  const showInfo = (
    title: string,
    description: string,
    type: "info" | "success" | "warning" = "info",
  ) => {
    setInfoDialog({ visible: true, title, description, type });
  };

  const loadSyncStatus = useCallback(async () => {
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
  }, [i18n.language]);

  const getDbSize = useCallback(async () => {
    try {
      const docDir = (FileSystem as any).documentDirectory;
      if (!docDir) return;

      const dbPath = `${docDir}SQLite/wally.db`;
      const info = await FileSystem.getInfoAsync(dbPath);
      if (info.exists && !info.isDirectory) {
        const size = info.size; // in bytes
        if (size < 1024) setDbSize(`${size} B`);
        else if (size < 1024 * 1024)
          setDbSize(`${(size / 1024).toFixed(1)} KB`);
        else setDbSize(`${(size / (1024 * 1024)).toFixed(1)} MB`);
      }
    } catch (error) {
      console.error("Error getting DB size:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      getDbSize();
    }, [getDbSize]),
  );

  useEffect(() => {
    fetchSettings();
    loadSyncStatus();
  }, [fetchSettings, loadSyncStatus]);

  useEffect(() => {
    // Cấu hình Google Sign-In
    if (Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
      import("@react-native-google-signin/google-signin").then(
        ({ GoogleSignin }) => {
          GoogleSignin.configure({
            webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
          });
        },
      );
    }
  }, []);

  const handleManualSync = async () => {
    // Kiểm tra kép: cả từ Store và trực tiếp từ Firebase Auth
    if (!user && !auth.currentUser) {
      showInfo(
        t("settings.login_required_title"),
        t("settings.login_required_desc"),
        "warning",
      );
      return;
    }
    setIsSyncing(true);
    try {
      await SyncService.sync(true);
      await loadSyncStatus();
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
      showInfo(
        t("common.error"),
        t("settings.error_expo_go_google"),
        "warning",
      );
      return;
    }
    try {
      const { GoogleSignin } =
        await import("@react-native-google-signin/google-signin");
      // 1. Kiểm tra Google Play Services (cho Android)
      await GoogleSignin.hasPlayServices();

      // 2. Mở hộp thoại đăng nhập Google
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;

      if (!idToken) {
        throw new Error(t("settings.error_google_token"));
      }

      // 3. Đăng nhập vào Firebase bằng ID Token
      const googleCredential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, googleCredential);

      if (userCredential.user) {
        setUser(userCredential.user);
        loadSyncStatus();
      }

      showInfo(
        t("settings.login_success_title"),
        t("settings.login_success_desc"),
        "success",
      );

      // Tự động đồng bộ sau khi đăng nhập
      handleManualSync();
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      if (error.code === "DEVELOPER_ERROR") {
        showInfo(
          t("settings.config_error_title"),
          t("settings.config_error_desc"),
          "warning",
        );
      } else {
        showInfo(
          t("settings.login_error_title"),
          t("settings.login_error_desc"),
          "warning",
        );
      }
    }
  };

  // Removed legacy gold modal effects

  // Removed handleUpdateGoldPrice

  return (
    <ImageBackground
      key={backgroundImageSetting}
      source={getAppBackground(appTheme, backgroundImageSetting)}
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View className="px-6 pt-[60px] mb-5">
          <View className="flex-row items-center gap-3">
            <View
              className={`w-10 h-10 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
            >
              <Menu size={22} color={primary} />
            </View>
            <View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {t("settings.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px]`}
              >
                {t("settings.system_section")}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-6 mb-5">
          <ProfileHeader
            user={user}
            isSyncing={isSyncing}
            lastSync={lastSync}
            onSync={handleManualSync}
            onLogin={handleGoogleLogin}
            onManageDevices={() => router.push("/profile")}
            onPressProfile={() => router.push("/profile")}
          />
        </View>

        <View className="px-6">
          {/* Quick Actions Grid */}
          <QuickActions
            isLight={isLight}
            textColor={textColor}
            user={user}
            isSyncing={isSyncing}
            onAction={(action) => {
              if (action === "gold") router.push("/exchange-rates");
              else if (action === "sync") handleManualSync();
              else if (action === "export" || action === "backup")
                router.push("/data-management");
              else if (action === "language") router.push("/language-settings");
              else if (action === "theme") router.push("/appearance");
              else if (action === "reports") router.push("/reports" as any);
              else if (action === "update") handleCheckUpdate();
            }}
          />

          {/* Detailed Settings List */}
          <View className="flex-row items-center gap-2 mb-2 ml-1">
            <View className="w-7 h-7 rounded-lg bg-blue-500/10 items-center justify-center">
              <Database size={14} color="#3B82F6" />
            </View>
            <Text
              className={`${textColor} text-sm font-black tracking-wider uppercase`}
            >
              {t("settings.advanced_section")}
            </Text>
          </View>

          <GlassCard
            className="mb-5 p-1"
            intensity={isLight ? 70 : 25}
            borderRadius={28}
          >
            <SettingsListItem
              icon={Database}
              title={t("settings.data_mgmt")}
              subtitle={t("settings.current_size", { size: dbSize })}
              color="#10B981"
              onPress={() => router.push("/data-management")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={TrendingUp}
              title={t("settings.cat_mgmt")}
              subtitle={t("settings.cat_mgmt_desc")}
              color="#F59E0B"
              onPress={() => router.push("/categories")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={RefreshCw}
              title={t("settings.recurring_mgmt")}
              subtitle={t("settings.recurring_mgmt_desc")}
              color="#3B82F6"
              onPress={() => router.push("/recurring")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={Sliders}
              title={t("settings.home_layout")}
              subtitle={t("settings.home_layout_desc")}
              color="#8B5CF6"
              onPress={() => router.push("/home-layout-settings")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
          </GlassCard>

          <View className="flex-row items-center gap-2 mb-2 ml-1 mt-1">
            <View className="w-7 h-7 rounded-lg bg-purple-500/10 items-center justify-center">
              <Brain size={14} color="#A855F7" />
            </View>
            <Text
              className={`${textColor} text-sm font-black tracking-wider uppercase`}
            >
              Intelligence & Tools
            </Text>
          </View>

          <GlassCard
            className="mb-5 p-1"
            intensity={isLight ? 70 : 25}
            borderRadius={28}
          >
            <SettingsListItem
              icon={Brain}
              title={t("ai_settings.title")}
              subtitle={t(
                "ai_settings.menu_subtitle",
                "Cấu hình mô hình Gemini & Gemma",
              )}
              color="#A855F7"
              onPress={() => router.push("/ai-settings")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={Sparkles}
              title={t("settings.show_floating_ai", "Nút Trợ lý AI lơ lửng")}
              subtitle={t("settings.show_floating_ai_desc", "Hiển thị nút Trợ lý AI nổi ở góc màn hình")}
              color="#EC4899"
              isLight={isLight}
              text={text}
              subText={subText}
              rightElement={
                <Switch
                  value={showFloatingAI}
                  onValueChange={async (value) => {
                    Haptics.selectionAsync();
                    await updateShowFloatingAI(value);
                  }}
                  trackColor={{ false: "#334155", true: "#EC4899" }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={ShoppingBag}
              title={t("settings.shopping_list", "Danh sách mua sắm")}
              subtitle={t(
                "settings.shopping_list_desc",
                "Quản lý đồ cần mua & đi chợ",
              )}
              color="#6366F1"
              onPress={() => router.push("/shopping-list")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={HandCoins}
              title={t("settings.debts", "Ghi nợ & Cho vay")}
              subtitle={t(
                "settings.debts_desc",
                "Theo dõi các khoản nợ & mượn",
              )}
              color="#10B981"
              onPress={() => router.push("/debts")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={ShieldAlert}
              title={t("settings.daily_spending_limit")}
              subtitle={
                dailySpendingLimit > 0
                  ? t("settings.limit_set", {
                      amount: formatCurrency(dailySpendingLimit),
                    })
                  : t("settings.daily_spending_limit_desc")
              }
              color="#EF4444"
              onPress={() => {
                setTempLimit(
                  dailySpendingLimit > 0
                    ? formatCurrencyInput(dailySpendingLimit.toString())
                    : "",
                );
                setLimitDialogVisible(true);
              }}
              isLight={isLight}
              text={text}
              subText={subText}
            />
          </GlassCard>

          <View className="flex-row items-center gap-2 mb-2 ml-1 mt-2">
            <View className="w-7 h-7 rounded-lg bg-green-500/10 items-center justify-center">
              <Lock size={14} color="#10B981" />
            </View>
            <Text
              className={`${textColor} text-sm font-black tracking-wider uppercase`}
            >
              {t("settings.security_section")}
            </Text>
          </View>
          <GlassCard
            className="mb-5 p-1"
            intensity={isLight ? 70 : 25}
            borderRadius={28}
          >
            <SettingsListItem
              icon={Lock}
              title={t("settings.pin_code")}
              subtitle={
                isPinEnabled
                  ? t("settings.pin_enabled")
                  : t("settings.pin_disabled")
              }
              color="#10B981"
              isLight={isLight}
              text={text}
              subText={subText}
              rightElement={
                <Switch
                  value={isPinEnabled}
                  onValueChange={async (value) => {
                    if (value) {
                      setPinMode("set");
                      setPinModalVisible(true);
                    } else {
                      await setPinEnabled(false);
                      // Nếu tắt PIN thì tắt luôn sinh trắc học
                      if (isBiometricEnabled) {
                        await setBiometricEnabled(false);
                      }
                    }
                  }}
                  trackColor={{ false: "#334155", true: "#10B981" }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            {isPinEnabled && (
              <>
                <View
                  className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
                />
                <SettingsListItem
                  icon={ShieldCheck}
                  title={t("settings.change_pin")}
                  color="#6366F1"
                  onPress={() => {
                    setPinMode("set");
                    setPinModalVisible(true);
                  }}
                  isLight={isLight}
                  text={text}
                  subText={subText}
                />
                {isBiometricSupported && (
                  <>
                    <View
                      className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
                    />
                    <SettingsListItem
                      icon={ShieldCheck}
                      title={t("settings.use_biometric")}
                      subtitle={t("settings.biometric_types")}
                      color="#8B5CF6"
                      isLight={isLight}
                      text={text}
                      subText={subText}
                      rightElement={
                        <Switch
                          value={isBiometricEnabled}
                          onValueChange={async (value) => {
                            if (value) {
                              // Yêu cầu xác thực trước khi bật
                              const success = await authenticateBiometric();
                              if (success) {
                                await setBiometricEnabled(true);
                                showInfo(
                                  t("common.success"),
                                  t("settings.success_biometric"),
                                  "success",
                                );
                              }
                            } else {
                              await setBiometricEnabled(false);
                            }
                          }}
                          trackColor={{ false: "#334155", true: "#8B5CF6" }}
                          thumbColor="#FFFFFF"
                        />
                      }
                    />
                  </>
                )}
              </>
            )}
          </GlassCard>

          {/* System & Info Section */}
          <View className="flex-row items-center gap-2 mb-2 ml-1 mt-2">
            <View className="w-7 h-7 rounded-lg bg-blue-500/10 items-center justify-center">
              <Info size={14} color="#3B82F6" />
            </View>
            <Text
              className={`${textColor} text-sm font-black tracking-wider uppercase`}
            >
              {t("settings.system_section")}
            </Text>
          </View>

          <GlassCard
            className="mb-5 p-1"
            intensity={isLight ? 70 : 25}
            borderRadius={28}
          >
            <SettingsListItem
              icon={Share2}
              title={t("settings.share_app")}
              subtitle={t("settings.share_app_desc")}
              color="#EC4899"
              onPress={() =>
                showInfo(
                  t("settings.share_title"),
                  t("settings.share_message"),
                  "success",
                )
              }
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={Bell}
              title={t("settings.notifications", "Thông báo")}
              subtitle={t(
                "settings.notifications_desc",
                "Quản lý thông báo và nhắc nhở",
              )}
              color="#8B5CF6"
              onPress={() => router.push("/notifications-settings")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={Sliders}
              title={t(
                "settings.auto_focus_amount",
                "Tự động lấy nét ô nhập tiền",
              )}
              subtitle={t(
                "settings.auto_focus_amount_desc",
                "Tự động mở bàn phím nhập số tiền khi vào màn hình ghi chép",
              )}
              color="#3B82F6"
              isLight={isLight}
              text={text}
              subText={subText}
              rightElement={
                <Switch
                  value={autoFocusAmount}
                  onValueChange={async (value) => {
                    Haptics.selectionAsync();
                    await updateAutoFocusAmount(value);
                  }}
                  trackColor={{ false: "#334155", true: "#3B82F6" }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={Info}
              title={t("settings.about")}
              subtitle={t("settings.about_desc")}
              color="#5B7FFF"
              onPress={() => {
                Haptics.selectionAsync();
                router.push("/about");
              }}
              isLight={isLight}
              text={text}
              subText={subText}
            />
          </GlassCard>

          {/* Update Modal */}
          {updateConfig && (
            <UpdateModal
              visible={!!updateConfig}
              config={updateConfig}
              onClose={() => setUpdateConfig(null)}
            />
          )}

          {/* Loading Overlay for update check */}
          <LoadingOverlay visible={isCheckingUpdate} isLight={isLight} />
          {/* Footer Info */}
          <View className="items-center justify-center py-8 opacity-40">
            <View className="flex-row items-center gap-2 mb-2">
              <View className="w-6 h-[1px] bg-white/20" />
              <Text
                className={`${textColor} text-[10px] font-black uppercase tracking-[2px]`}
              >
                Wally Wallet
              </Text>
              <View className="w-6 h-[1px] bg-white/20" />
            </View>
            <Text className={`${subTextColor} text-[8px] font-bold`}>
              Version {Constants.expoConfig?.version || "1.0.0"} • Made with ❤️
              by Wally Team
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* MODALS */}

      {/* ThemeModal removed */}

      {/* NotifyModal removed */}

      {/* REPO DIALOGS */}
      <Dialog
        visible={infoDialog.visible}
        onClose={() => setInfoDialog({ ...infoDialog, visible: false })}
        onConfirm={() => setInfoDialog({ ...infoDialog, visible: false })}
        title={infoDialog.title}
        description={infoDialog.description}
        confirmLabel={t("settings.understood")}
        hideCancel={true}
        isDanger={infoDialog.type === "warning"}
        icon={
          infoDialog.type === "success"
            ? CheckCircle2
            : infoDialog.type === "warning"
              ? AlertCircle
              : Info
        }
      />

      <Dialog
        visible={limitDialogVisible}
        onClose={() => setLimitDialogVisible(false)}
        onConfirm={async () => {
          const limit = parseFloat(tempLimit.replace(/[^0-9]/g, "")) || 0;
          await updateDailySpendingLimit(limit);
          setLimitDialogVisible(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }}
        title={t("settings.daily_spending_limit")}
        confirmLabel={t("common.save")}
        isDanger={false}
        icon={ShieldAlert}
        description={
          <View className="w-full mt-4">
            <Text className={`${subTextColor} text-center text-xs mb-4`}>
              {t("settings.daily_limit_modal_desc")}
            </Text>
            <View
              className={`h-16 rounded-2xl border ${borderColor} bg-black/5 flex-row items-center px-4`}
            >
              <TextInput
                className={`flex-1 ${textColor} text-xl font-black`}
                placeholder="0"
                placeholderTextColor={isLight ? "#94A3B8" : "#475569"}
                keyboardType="numeric"
                value={tempLimit}
                onChangeText={(text) => setTempLimit(formatCurrencyInput(text))}
                autoFocus
              />
              <Text className={`${subTextColor} font-bold`}>VND</Text>
            </View>
          </View>
        }
      />

      <Modal
        visible={pinModalVisible}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <PinScreen
          mode={pinMode}
          onSuccess={async (pin) => {
            if (pinMode === "set" && pin) {
              await savePin(pin);
              await setPinEnabled(true);
              showInfo(
                t("common.success"),
                t("settings.success_pin_set"),
                "success",
              );
            }
            setPinModalVisible(false);
          }}
          onCancel={() => setPinModalVisible(false)}
        />
      </Modal>
    </ImageBackground>
  );
}

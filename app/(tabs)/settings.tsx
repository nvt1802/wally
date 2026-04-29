import { PinScreen } from "@/components/security/PinScreen";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { clearDb } from "@/db/client";
import { seedData } from "@/db/seeds";
import { auth } from "@/lib/firebase";
import { NotificationService } from "@/services/NotificationService";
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
  CheckCircle2,
  Database,
  Info,
  Lock,
  RefreshCw,
  Share2,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react-native";

import { CloudSync } from "@/components/settings/CloudSync";
import { QuickActions } from "@/components/settings/QuickActions";
import { SettingsListItem } from "@/components/settings/SettingsListItem";
import { GoldPriceModal } from "@/components/settings/modals/GoldPriceModal";
import { NotifyModal } from "@/components/settings/modals/NotifyModal";
import { ThemeModal } from "@/components/settings/modals/ThemeModal";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  ImageBackground,
  Modal,
  PanResponder,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";

import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";

import { useTranslation } from "react-i18next";

export default function SettingsScreen() {
  const router = useRouter();
  const {
    goldPrice,
    appTheme,
    notificationEnabled,
    notificationTime,
    fetchSettings,
    updateGoldPrice,
    updateTheme,
    updateNotificationEnabled,
    updateNotificationTime,
  } = useSettingsStore();
  const {
    textColor,
    subTextColor,
    iconColor,
    isLight,
    borderColor,
    overlayClass,
    background,
    text,
    subText,
  } = useThemeColors();

  const [goldPriceInput, setGoldPriceInput] = useState("");
  const [goldModalVisible, setGoldModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [notifyModalVisible, setNotifyModalVisible] = useState(false);

  const { user, setUser, logout } = useAuthStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  // Generic Info Dialog State
  const [infoDialog, setInfoDialog] = useState({
    visible: false,
    title: "",
    description: "",
    type: "info" as "info" | "success" | "warning",
  });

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

  // Swipe to close logic for drawers
  const pan = useRef(new Animated.ValueXY()).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Capture movement if it's mostly vertical and downwards
        return (
          Math.abs(gestureState.dy) > 5 &&
          gestureState.dy > 0 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx)
        );
      },
      onPanResponderMove: Animated.event([null, { dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 80 || gestureState.vy > 0.5) {
          // Swipe down threshold or high velocity
          Animated.timing(pan, {
            toValue: { x: 0, y: 600 },
            duration: 200,
            useNativeDriver: false,
          }).start(() => {
            setGoldModalVisible(false);
            setThemeModalVisible(false);
            setNotifyModalVisible(false);
            pan.setValue({ x: 0, y: 0 });
          });
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
            friction: 8,
            tension: 40,
          }).start();
        }
      },
    }),
  ).current;
  const { t, i18n } = useTranslation();

  const [dbSize, setDbSize] = useState("0 B");
  const [pinMode, setPinMode] = useState<"set" | "verify">("set");
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleTimeChange = async (event: any, selectedDate?: Date) => {
    setShowTimePicker(false);
    if (selectedDate) {
      const hours = selectedDate.getHours();
      const minutes = selectedDate.getMinutes();
      const timeString = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
      await updateNotificationTime(timeString);

      if (notificationEnabled) {
        await NotificationService.scheduleDailyReminder(hours, minutes);
      }
    }
  };

  const showInfo = (
    title: string,
    description: string,
    type: "info" | "success" | "warning" = "info",
  ) => {
    setInfoDialog({ visible: true, title, description, type });
  };

  const loadSyncStatus = async () => {
    const time = await AsyncStorage.getItem("@last_sync_time");
    if (time) {
      const date = new Date(time);
      setLastSync(
        date.toLocaleString(i18n.language === "vi" ? "vi-VN" : "en-US"),
      );
    }
  };

  const getDbSize = async () => {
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
  };

  useFocusEffect(
    useCallback(() => {
      getDbSize();
    }, []),
  );

  useEffect(() => {
    fetchSettings();
    loadSyncStatus();
  }, [fetchSettings]);

  useEffect(() => {
    // Sử dụng Dynamic Import để tránh lỗi trên Expo Go và vượt qua kiểm tra ESLint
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
      await SyncService.sync();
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

  useEffect(() => {
    setGoldPriceInput(goldPrice.toString());
  }, [goldPrice]);

  const handleUpdateGoldPrice = async () => {
    const price = parseFloat(goldPriceInput.replace(/[^0-9.]/g, ""));
    if (isNaN(price) || price < 0) {
      showInfo(
        t("common.error"),
        t("settings.error_invalid_gold_price"),
        "warning",
      );
      return;
    }

    try {
      await updateGoldPrice(price);
      setGoldModalVisible(false);
      showInfo(
        t("common.success"),
        t("settings.success_gold_price"),
        "success",
      );
    } catch (error) {
      console.error("Error updating gold price:", error);
      showInfo(t("common.error"), t("settings.error_db_connection"), "warning");
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View className="px-6 pt-[60px] mb-8">
          <Text className={`${textColor} text-3xl font-black tracking-tight`}>
            {t("settings.title")}
          </Text>
          <Text
            className={`${subTextColor} text-xs font-bold uppercase tracking-[4px]`}
          >
            {t("settings.system_section")}
          </Text>
        </View>

        <View className="px-6">
          {/* Quick Actions Grid */}
          <QuickActions
            isLight={isLight}
            textColor={textColor}
            onAction={(action) => {
              if (action === "gold") setGoldModalVisible(true);
              else if (action === "export" || action === "backup")
                router.push("/data-management");
              else if (action === "language") router.push("/language-settings");
              else if (action === "theme") setThemeModalVisible(true);
              else if (action === "reports") router.push("/reports" as any);
              else if (action === "notify") setNotifyModalVisible(true);
            }}
          />

          {/* Cloud Sync Section */}
          <CloudSync
            user={user}
            isLight={isLight}
            isSyncing={isSyncing}
            lastSync={lastSync}
            onSync={handleManualSync}
            onLogin={handleGoogleLogin}
            onLogout={async () => {
              if (
                Constants.executionEnvironment !==
                ExecutionEnvironment.StoreClient
              ) {
                const { GoogleSignin } =
                  await import("@react-native-google-signin/google-signin");
                await GoogleSignin.signOut();
              }
              await clearDb();
              await seedData();
              await AsyncStorage.removeItem("@last_sync_time");
              logout();
            }}
            textColor={textColor}
            subTextColor={subTextColor}
            text={text}
            subText={subText}
          />

          {/* Detailed Settings List */}
          <View className="flex-row items-center gap-2 mb-4 ml-1">
            <View
              className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-purple-600" : "bg-purple-400/40"}`}
            />
            <Text
              className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
            >
              {t("settings.advanced_section")}
            </Text>
          </View>

          <GlassCard
            className="mb-8 p-1"
            intensity={isLight ? 80 : 30}
            borderRadius={24}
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
              icon={Users}
              title={t("settings.shared_wallets")}
              subtitle={t("settings.shared_wallets_desc")}
              color="#A855F7"
              onPress={() => router.push("/wallets")}
              isLight={isLight}
              text={text}
              subText={subText}
            />
          </GlassCard>

          <View className="flex-row items-center gap-2 mb-4 ml-1 mt-6">
            <View
              className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-green-600" : "bg-green-400/40"}`}
            />
            <Text
              className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
            >
              {t("settings.security_section")}
            </Text>
          </View>
          <GlassCard
            className="mb-6 p-1"
            intensity={isLight ? 70 : 20}
            borderRadius={24}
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
          <View className="flex-row items-center gap-2 mb-4 ml-1 mt-6">
            <View
              className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-blue-600" : "bg-blue-400/40"}`}
            />
            <Text
              className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
            >
              {t("settings.system_section")}
            </Text>
          </View>

          <GlassCard
            className="mb-8 p-1"
            intensity={isLight ? 70 : 20}
            borderRadius={24}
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
        </View>
      </ScrollView>

      {/* MODALS */}
      <GoldPriceModal
        visible={goldModalVisible}
        onClose={() => setGoldModalVisible(false)}
        value={goldPriceInput}
        onChange={(text) => setGoldPriceInput(text.replace(/\D/g, ""))}
        onConfirm={handleUpdateGoldPrice}
        panResponder={panResponder}
        pan={pan}
        themeProps={{
          textColor,
          subTextColor,
          iconColor,
          isLight,
          borderColor,
          overlayClass,
          background,
        }}
      />

      <ThemeModal
        visible={themeModalVisible}
        onClose={() => setThemeModalVisible(false)}
        appTheme={appTheme}
        updateTheme={updateTheme}
        panResponder={panResponder}
        pan={pan}
        themeProps={{
          textColor,
          iconColor,
          isLight,
          borderColor,
          overlayClass,
          background,
        }}
      />

      <NotifyModal
        visible={notifyModalVisible}
        onClose={() => setNotifyModalVisible(false)}
        notificationEnabled={notificationEnabled}
        notificationTime={notificationTime}
        updateNotificationEnabled={updateNotificationEnabled}
        onScheduleReminder={NotificationService.scheduleDailyReminder}
        onCancelReminders={NotificationService.cancelAllReminders}
        showTimePicker={showTimePicker}
        onShowTimePicker={setShowTimePicker}
        onTimeChange={handleTimeChange}
        panResponder={panResponder}
        pan={pan}
        themeProps={{
          textColor,
          subTextColor,
          isLight,
          borderColor,
          overlayClass,
          background,
          text,
          subText,
        }}
      />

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

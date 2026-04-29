import { PinScreen } from "@/components/security/PinScreen";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { clearDb, getDb } from "@/db/client";
import { seedData } from "@/db/seeds";
import { auth } from "@/lib/firebase";
import { DataService } from "@/services/DataService";
import { NotificationService } from "@/services/NotificationService";
import { SyncService } from "@/services/SyncService";
import { useAuthStore } from "@/store/useAuthStore";
import { useSecurityStore } from "@/store/useSecurityStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as FileSystem from "expo-file-system";
import { useRouter } from "expo-router";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Database,
  Info,
  Lock,
  Share2,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
} from "lucide-react-native";

import { CloudSync } from "@/components/settings/CloudSync";
import { QuickActions } from "@/components/settings/QuickActions";
import { SettingsListItem } from "@/components/settings/SettingsListItem";
import { DataManagementModal } from "@/components/settings/modals/DataManagementModal";
import { GoldPriceModal } from "@/components/settings/modals/GoldPriceModal";
import { InfoDialogs } from "@/components/settings/modals/InfoDialogs";
import { NotifyModal } from "@/components/settings/modals/NotifyModal";
import { ThemeModal } from "@/components/settings/modals/ThemeModal";

import { useEffect, useRef, useState } from "react";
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
  const [resetModalVisible, setResetModalVisible] = useState(false);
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

  const { isPinEnabled, setPinEnabled, savePin } = useSecurityStore();
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [dataModalVisible, setDataModalVisible] = useState(false);
  const [versionModalVisible, setVersionModalVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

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
            setDataModalVisible(false);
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
      setLastSync(date.toLocaleString("vi-VN"));
    }
  };

  useEffect(() => {
    fetchSettings();
    loadSyncStatus();
    getDbSize();
  }, [fetchSettings]);

  useEffect(() => {
    // Sử dụng Dynamic Import để tránh lỗi trên Expo Go và vượt qua kiểm tra ESLint
    if (Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
      import("@react-native-google-signin/google-signin")
        .then(({ GoogleSignin }) => {
          GoogleSignin.configure({
            webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
          });
        })
        .catch((e) => {
          console.warn("GoogleSignin not available", e);
        });
    }
  }, []);

  const getDbSize = async () => {
    try {
      // Sử dụng cách truy cập này để tránh lỗi TypeScript không nhận diện được thuộc tính trong một số môi trường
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

  useEffect(() => {
    if (dataModalVisible) {
      getDbSize();
    }
  }, [dataModalVisible]);

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      await DataService.exportTransactionsToCSV();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      showInfo("Lỗi", error.message || "Không thể xuất file", "warning");
    } finally {
      setIsExporting(false);
    }
  };

  const handleBackup = async () => {
    try {
      setIsBackingUp(true);
      await DataService.backupDatabase();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      showInfo("Lỗi", error.message || "Không thể sao lưu", "warning");
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestore = async () => {
    try {
      setIsRestoring(true);
      const success = await DataService.restoreDatabase();
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        showInfo(
          "Thành công",
          "Đã khôi phục dữ liệu. Ứng dụng sẽ khởi động lại.",
          "success",
        );
        // Reload settings to see new DB size
        setTimeout(() => fetchSettings(), 1500);
      }
    } catch (error: any) {
      showInfo("Lỗi", error.message || "Không thể khôi phục", "warning");
    } finally {
      setIsRestoring(false);
    }
  };

  const handleManualSync = async () => {
    // Kiểm tra kép: cả từ Store và trực tiếp từ Firebase Auth
    if (!user && !auth.currentUser) {
      showInfo(
        "Yêu cầu đăng nhập",
        "Vui lòng đăng nhập để sử dụng tính năng đồng bộ",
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
        "Không hỗ trợ",
        "Tính năng Đăng nhập Google không khả dụng trên Expo Go. Vui lòng sử dụng bản Development Build.",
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
        throw new Error("Không lấy được ID Token từ Google");
      }

      // 3. Đăng nhập vào Firebase bằng ID Token
      const googleCredential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, googleCredential);

      if (userCredential.user) {
        setUser(userCredential.user);
      }

      showInfo(
        "Đăng nhập thành công",
        "Tài khoản của bạn đã được kết nối với Cloud.",
        "success",
      );

      // Tự động đồng bộ sau khi đăng nhập
      handleManualSync();
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      if (error.code === "DEVELOPER_ERROR") {
        showInfo(
          "Lỗi Cấu Hình",
          "Web Client ID không hợp lệ hoặc bị thiếu. Vui lòng kiểm tra lại cấu hình GoogleSignin trong mã nguồn.",
          "warning",
        );
      } else {
        showInfo(
          "Lỗi Đăng Nhập",
          "Không thể đăng nhập bằng Google lúc này. Vui lòng thử lại sau.",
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
      showInfo("Lỗi", "Vui lòng nhập giá vàng hợp lệ", "warning");
      return;
    }

    try {
      await updateGoldPrice(price);
      setGoldModalVisible(false);
      showInfo("Thành công", "Đã cập nhật giá vàng mới nhất", "success");
    } catch (error) {
      console.error("Error updating gold price:", error);
      showInfo("Lỗi", "Không thể kết nối với cơ sở dữ liệu", "warning");
    }
  };

  const handleResetData = () => {
    setResetModalVisible(true);
  };

  const confirmResetData = async () => {
    try {
      const db = await getDb();
      await db.execAsync("DELETE FROM transactions");
      await db.execAsync("DELETE FROM budgets");
      await db.execAsync("DELETE FROM categories");
      await seedData();
      setResetModalVisible(false);
      showInfo("Thành công", "Toàn bộ dữ liệu đã được làm mới", "success");
    } catch (error) {
      console.error("Error resetting data:", error);
      showInfo("Lỗi", "Không thể xóa dữ liệu vào lúc này", "warning");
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
            Trung tâm
          </Text>
          <Text
            className={`${subTextColor} text-xs font-bold uppercase tracking-[4px]`}
          >
            Hệ thống & Tùy chỉnh
          </Text>
        </View>

        <View className="px-6">
          {/* Quick Actions Grid */}
          <QuickActions
            isLight={isLight}
            textColor={textColor}
            onAction={(action) => {
              if (action === "gold") setGoldModalVisible(true);
              else if (action === "export") handleExportCSV();
              else if (action === "backup") handleBackup();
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
              Nâng cao
            </Text>
          </View>

          <GlassCard
            className="mb-8 p-1"
            intensity={isLight ? 80 : 30}
            borderRadius={24}
          >
            <SettingsListItem
              icon={Database}
              title="Quản lý dữ liệu"
              subtitle={`Dung lượng hiện tại: ${dbSize}`}
              color="#10B981"
              onPress={() => setDataModalVisible(true)}
              isLight={isLight}
              text={text}
              subText={subText}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={TrendingUp}
              title="Quản lý danh mục"
              subtitle="Chỉnh sửa phân loại thu chi"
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
              title="Giao dịch định kỳ"
              subtitle="Quản lý Subscriptions & Hóa đơn"
              color="#3B82F6"
              onPress={() => router.push("/recurring")}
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
              Bảo mật
            </Text>
          </View>
          <GlassCard
            className="mb-6 p-1"
            intensity={isLight ? 70 : 20}
            borderRadius={24}
          >
            <SettingsListItem
              icon={Lock}
              title="Mã PIN bảo mật"
              subtitle={isPinEnabled ? "Đang bật" : "Đang tắt"}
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
                  title="Thay đổi mã PIN"
                  color="#6366F1"
                  onPress={() => {
                    setPinMode("set");
                    setPinModalVisible(true);
                  }}
                  isLight={isLight}
                  text={text}
                  subText={subText}
                />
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
              Hệ thống
            </Text>
          </View>

          <GlassCard
            className="mb-8 p-1"
            intensity={isLight ? 70 : 20}
            borderRadius={24}
          >
            <SettingsListItem
              icon={Share2}
              title="Chia sẻ ứng dụng"
              subtitle="Mời bạn bè sử dụng Wally"
              color="#EC4899"
              onPress={() =>
                showInfo(
                  "Chia sẻ",
                  "Cảm ơn bạn đã tin tưởng và chia sẻ Wally với mọi người!",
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
              title="Phiên bản phần mềm"
              subtitle={`Build v${process.env.EXPO_PUBLIC_APP_VERSION || "1.0.0"}`}
              color={iconColor}
              onPress={() => {
                Haptics.selectionAsync();
                setVersionModalVisible(true);
              }}
              isLight={isLight}
              text={text}
              subText={subText}
              rightElement={
                <View className="flex-row items-center gap-2">
                  <Text className={`${subTextColor} text-[10px] font-bold`}>
                    LATEST
                  </Text>
                  <ChevronRight
                    size={14}
                    color={
                      isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                    }
                  />
                </View>
              }
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={Info}
              title="Thông tin về ứng dụng"
              subtitle="Khám phá tất cả tính năng của ứng dụng"
              color="#5B7FFF"
              onPress={() => {
                Haptics.selectionAsync();
                setAboutModalVisible(true);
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

      <DataManagementModal
        visible={dataModalVisible}
        onClose={() => setDataModalVisible(false)}
        dbSize={dbSize}
        isExporting={isExporting}
        isBackingUp={isBackingUp}
        isRestoring={isRestoring}
        onExport={handleExportCSV}
        onBackup={handleBackup}
        onRestore={handleRestore}
        onReset={() => {
          setDataModalVisible(false);
          handleResetData();
        }}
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

      {/* REPO DIALOGS */}
      <Dialog
        visible={infoDialog.visible}
        onClose={() => setInfoDialog({ ...infoDialog, visible: false })}
        onConfirm={() => setInfoDialog({ ...infoDialog, visible: false })}
        title={infoDialog.title}
        description={infoDialog.description}
        confirmLabel="Đã hiểu"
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
        visible={resetModalVisible}
        onClose={() => setResetModalVisible(false)}
        onConfirm={confirmResetData}
        title="Xóa toàn bộ dữ liệu?"
        description="Tất cả giao dịch và cài đặt sẽ bị xóa vĩnh viễn. Bạn có chắc chắn không? Hành động này không thể hoàn tác."
        confirmLabel="Xác nhận xóa"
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
              showInfo("Thành công", "Đã thiết lập mã PIN bảo mật", "success");
            }
            setPinModalVisible(false);
          }}
          onCancel={() => setPinModalVisible(false)}
        />
      </Modal>

      <InfoDialogs
        aboutVisible={aboutModalVisible}
        onCloseAbout={() => setAboutModalVisible(false)}
        versionVisible={versionModalVisible}
        onCloseVersion={() => setVersionModalVisible(false)}
        appVersion={process.env.EXPO_PUBLIC_APP_VERSION || "1.0.0"}
        themeProps={{ textColor, subTextColor }}
      />
    </ImageBackground>
  );
}

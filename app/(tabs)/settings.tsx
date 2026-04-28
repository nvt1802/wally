import { PinScreen } from "@/components/security/PinScreen";
import { Button } from "@/components/ui/Button";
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
import DateTimePicker from "@react-native-community/datetimepicker";
import { BlurView } from "expo-blur";
import Constants, { ExecutionEnvironment } from "expo-constants";
import * as FileSystem from "expo-file-system";
import { useRouter } from "expo-router";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Database,
  Download,
  FileText,
  Info,
  Lock,
  LogOut,
  Palette,
  PieChart,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  UserCircle,
  Wallet,
  X,
} from "lucide-react-native";

import { useEffect, useRef, useState } from "react";
import {
  Animated,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { APP_THEMES, getAppBackground, useThemeColors } from "@/utils/theme";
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

  const QuickTile = ({ icon: Icon, title, color, onPress }: any) => (
    <TouchableOpacity
      onPress={
        onPress ||
        (() =>
          showInfo(
            "Sắp ra mắt",
            `Tính năng ${title} đang được hoàn thiện và sẽ sớm ra mắt bạn!`,
          ))
      }
      className="w-[31%] mb-4"
      activeOpacity={0.7}
    >
      <GlassCard
        intensity={isLight ? 80 : 30}
        className="items-center py-4 px-2"
        borderRadius={20}
      >
        <View
          className="w-10 h-10 rounded-2xl items-center justify-center mb-2"
          style={{ backgroundColor: color + "15" }}
        >
          <Icon size={20} color={color} />
        </View>
        <Text
          className={`${textColor} text-[10px] font-bold text-center opacity-80`}
          numberOfLines={1}
        >
          {title}
        </Text>
      </GlassCard>
    </TouchableOpacity>
  );

  const ListItem = ({
    icon: Icon,
    title,
    subtitle,
    color,
    onPress,
    rightElement,
    titleColor,
    subtitleColor,
  }: any) => (
    <TouchableOpacity
      onPress={onPress || (() => {})}
      className="flex-row items-center justify-between p-4 mb-3"
      activeOpacity={0.7}
      disabled={!onPress && !rightElement}
    >
      <View className="flex-row items-center flex-1">
        <View
          className="w-10 h-10 rounded-xl items-center justify-center mr-4"
          style={{ backgroundColor: color + "10" }}
        >
          <Icon size={20} color={color} />
        </View>
        <View>
          <Text
            className="text-sm font-bold"
            style={{ color: titleColor || text }}
          >
            {title}
          </Text>
          {subtitle && (
            <Text
              className="text-[9px] font-medium uppercase tracking-widest mt-0.5"
              style={{
                color: subtitleColor || subText,
              }}
            >
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightElement || (
        <ChevronRight
          size={16}
          color={
            titleColor ||
            (isLight ? "rgba(0, 0, 0, 0.2)" : "rgba(255,255,255,0.2)")
          }
        />
      )}
    </TouchableOpacity>
  );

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
          <View className="flex-row flex-wrap justify-between mb-8">
            <QuickTile
              icon={TrendingUp}
              title="Tỷ giá"
              color="#EAB308"
              onPress={() => setGoldModalVisible(true)}
            />
            <QuickTile
              icon={FileText}
              title="Xuất File"
              color="#5B7FFF"
              onPress={handleExportCSV}
            />
            <QuickTile
              icon={Cloud}
              title="Sao lưu"
              color="#10B981"
              onPress={handleBackup}
            />
            <QuickTile
              icon={Palette}
              title="Giao diện"
              color="#F59E0B"
              onPress={() => setThemeModalVisible(true)}
            />
            <QuickTile
              icon={PieChart}
              title="Báo cáo"
              color="#EC4899"
              onPress={() => router.push("/reports" as any)}
            />
            <QuickTile
              icon={Bell}
              title="Thông báo"
              color="#8B5CF6"
              onPress={() => setNotifyModalVisible(true)}
            />
          </View>

          {/* Cloud Sync Section */}
          <View className="flex-row items-center gap-2 mb-4 ml-1">
            <View
              className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-blue-600" : "bg-blue-400/40"}`}
            />
            <Text
              className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
            >
              Đồng bộ Cloud
            </Text>
          </View>

          <GlassCard
            className="mb-8 p-1"
            intensity={isLight ? 80 : 30}
            borderRadius={24}
          >
            {user ? (
              <>
                <ListItem
                  icon={UserCircle}
                  title={user.displayName || "Người dùng Wally"}
                  subtitle={user.email}
                  color="#10B981"
                  rightElement={
                    <TouchableOpacity
                      onPress={async () => {
                        if (
                          Constants.executionEnvironment !==
                          ExecutionEnvironment.StoreClient
                        ) {
                          const { GoogleSignin } =
                            await import("@react-native-google-signin/google-signin");
                          await GoogleSignin.signOut();
                        }
                        await clearDb();
                        await seedData(); // Re-seed default categories
                        await AsyncStorage.removeItem("@last_sync_time");
                        logout();
                      }}
                      className="p-2 bg-red-500/10 rounded-xl"
                    >
                      <LogOut size={16} color="#EF4444" />
                    </TouchableOpacity>
                  }
                />
                <View
                  className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
                />
                <ListItem
                  icon={RefreshCw}
                  title="Đồng bộ ngay"
                  subtitle={
                    lastSync
                      ? `Đồng bộ lần cuối: ${lastSync}`
                      : "Chưa từng đồng bộ"
                  }
                  color="#5B7FFF"
                  onPress={handleManualSync}
                  rightElement={
                    <Text
                      className={`${isSyncing ? "text-blue-400" : subTextColor} text-xs font-bold`}
                    >
                      {isSyncing ? "Đang đồng bộ..." : "Nhấn để đồng bộ"}
                    </Text>
                  }
                />
              </>
            ) : (
              <ListItem
                icon={Cloud}
                title="Đăng nhập để đồng bộ"
                subtitle="Dữ liệu của bạn sẽ được lưu trữ an toàn"
                color="#5B7FFF"
                onPress={handleGoogleLogin}
              />
            )}
          </GlassCard>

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
            <ListItem
              icon={Database}
              title="Quản lý dữ liệu"
              subtitle={`Dung lượng hiện tại: ${dbSize}`}
              color="#10B981"
              onPress={() => setDataModalVisible(true)}
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <ListItem
              icon={TrendingUp}
              title="Quản lý danh mục"
              subtitle="Chỉnh sửa phân loại thu chi"
              color="#F59E0B"
              onPress={() => router.push("/categories")}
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
            <ListItem
              icon={Lock}
              title="Mã PIN bảo mật"
              subtitle={isPinEnabled ? "Đang bật" : "Đang tắt"}
              color="#10B981"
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
                <ListItem
                  icon={ShieldCheck}
                  title="Thay đổi mã PIN"
                  color="#6366F1"
                  onPress={() => {
                    setPinMode("set");
                    setPinModalVisible(true);
                  }}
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
            <ListItem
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
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <ListItem
              icon={Info}
              title="Phiên bản phần mềm"
              subtitle={`Build v${process.env.EXPO_PUBLIC_APP_VERSION || "1.0.0"}`}
              color={iconColor}
              onPress={() => {
                Haptics.selectionAsync();
                setVersionModalVisible(true);
              }}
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
            <ListItem
              icon={Info}
              title="Thông tin về ứng dụng"
              subtitle="Khám phá tất cả tính năng của ứng dụng"
              color="#5B7FFF"
              onPress={() => {
                Haptics.selectionAsync();
                setAboutModalVisible(true);
              }}
            />
          </GlassCard>
        </View>
      </ScrollView>

      {/* Gold Price Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={goldModalVisible}
        onRequestClose={() => setGoldModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <View className={`flex-1 justify-end ${overlayClass}`}>
            <Animated.View
              {...panResponder.panHandlers}
              className={`w-full p-8 pt-4 rounded-t-[40px] border-t ${borderColor} overflow-hidden`}
              style={{
                transform: [{ translateY: pan.y }],
                backgroundColor: background,
              }}
            >
              {/* Drawer Handle */}
              <View className="items-center mb-6">
                <View
                  className={`w-12 h-1.5 ${isLight ? "bg-black/10" : "bg-white/20"} rounded-full`}
                />
              </View>
              {/* High intensity blur background */}
              <View style={StyleSheet.absoluteFill}>
                <BlurView
                  intensity={95}
                  tint={isLight ? "light" : "dark"}
                  style={StyleSheet.absoluteFill}
                />
              </View>
              <View className="flex-row justify-between items-center mb-6">
                <View>
                  <Text className={`${textColor} text-xl font-black`}>
                    Thị giá vàng
                  </Text>
                  <Text
                    className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest mt-1`}
                  >
                    Đơn vị: VND / Chỉ
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setGoldModalVisible(false)}
                  className={`p-2 ${isLight ? "bg-black/5" : "bg-white/5"} rounded-full`}
                >
                  <X size={20} color={iconColor} />
                </TouchableOpacity>
              </View>

              <View className="mb-8 items-center">
                <TextInput
                  className={`${textColor} text-4xl font-black py-4 border-b ${isLight ? "border-black/10" : "border-white/20"} text-center w-full`}
                  value={
                    goldPriceInput
                      ? goldPriceInput
                          .toString()
                          .replace(/\D/g, "")
                          .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                      : ""
                  }
                  onChangeText={(text) =>
                    setGoldPriceInput(text.replace(/\D/g, ""))
                  }
                  placeholder="0"
                  placeholderTextColor={
                    isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                  }
                  keyboardType="numeric"
                  autoFocus={true}
                />
              </View>

              <Button
                title="Xác nhận cập nhật"
                onPress={handleUpdateGoldPrice}
                className="bg-yellow-500 rounded-2xl py-4"
              />
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Theme Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={themeModalVisible}
        onRequestClose={() => setThemeModalVisible(false)}
      >
        <View className={`flex-1 justify-end ${overlayClass}`}>
          <Animated.View
            {...panResponder.panHandlers}
            className={`rounded-t-[40px] p-8 pt-4 border-t ${borderColor} overflow-hidden`}
            style={{
              transform: [{ translateY: pan.y }],
              backgroundColor: isLight ? "rgba(255,255,255,0.95)" : background,
            }}
          >
            {/* Drawer Handle */}
            <View className="items-center mb-6">
              <View
                className={`w-12 h-1.5 ${isLight ? "bg-black/10" : "bg-white/20"} rounded-full`}
              />
            </View>
            {/* High intensity blur background */}
            <View style={StyleSheet.absoluteFill}>
              <BlurView
                intensity={95}
                tint={isLight ? "light" : "dark"}
                style={StyleSheet.absoluteFill}
              />
            </View>
            <View className="flex-row justify-between items-center mb-8">
              <Text className={`${textColor} text-2xl font-black`}>
                Chọn chủ đề
              </Text>
              <TouchableOpacity
                onPress={() => setThemeModalVisible(false)}
                className={`p-2 ${isLight ? "bg-black/5" : "bg-white/5"} rounded-full`}
              >
                <X size={20} color={iconColor} />
              </TouchableOpacity>
            </View>

            <View className="flex-row flex-wrap justify-between gap-4">
              {Object.keys(APP_THEMES).map((themeKey) => (
                <TouchableOpacity
                  key={themeKey}
                  onPress={() => {
                    updateTheme(themeKey);
                    Haptics.selectionAsync();
                  }}
                  className={`w-[47%] aspect-[4/3] rounded-3xl overflow-hidden border-2 ${appTheme === themeKey ? "border-blue-500" : "border-transparent"}`}
                >
                  <ImageBackground
                    source={getAppBackground(themeKey)}
                    className="flex-1 justify-end p-3"
                  >
                    <View className="bg-black/40 px-2 py-1 rounded-lg self-start">
                      <Text className="text-white text-[10px] font-black uppercase tracking-widest">
                        {themeKey}
                      </Text>
                    </View>
                    {appTheme === themeKey && (
                      <View className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full items-center justify-center">
                        <CheckCircle2 size={14} color="white" />
                      </View>
                    )}
                  </ImageBackground>
                </TouchableOpacity>
              ))}
            </View>

            <View className="h-10" />
          </Animated.View>
        </View>
      </Modal>

      {/* Notification Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={notifyModalVisible}
        onRequestClose={() => setNotifyModalVisible(false)}
      >
        <View className={`flex-1 justify-end ${overlayClass}`}>
          <Animated.View
            {...panResponder.panHandlers}
            className={`rounded-t-[40px] p-8 pt-4 border-t ${borderColor} overflow-hidden`}
            style={{
              transform: [{ translateY: pan.y }],
              backgroundColor: background,
            }}
          >
            {/* Drawer Handle */}
            <View className="items-center mb-6">
              <View className="w-12 h-1.5 bg-white/20 rounded-full" />
            </View>

            <View className="flex-row justify-between items-center mb-8">
              <Text
                style={{ color: "#FFFFFF" }}
                className="text-2xl font-black"
              >
                Thông báo
              </Text>
              <TouchableOpacity
                onPress={() => setNotifyModalVisible(false)}
                className="p-2 bg-white/10 rounded-full"
              >
                <X size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <GlassCard className="p-1 mb-6" intensity={40} borderRadius={24}>
              <ListItem
                icon={Bell}
                title="Nhắc nhở hằng ngày"
                titleColor="#FFFFFF"
                subtitle={
                  notificationEnabled
                    ? `Bật lúc ${notificationTime}`
                    : "Đang tắt"
                }
                subtitleColor="rgba(255,255,255,0.6)"
                color="#A855F7"
                rightElement={
                  <Switch
                    value={notificationEnabled}
                    onValueChange={async (value) => {
                      await updateNotificationEnabled(value);
                      if (value) {
                        const [h, m] = notificationTime.split(":").map(Number);
                        await NotificationService.scheduleDailyReminder(h, m);
                      } else {
                        await NotificationService.cancelAllReminders();
                      }
                    }}
                    trackColor={{ false: "#334155", true: "#A855F7" }}
                    thumbColor="#FFFFFF"
                  />
                }
              />
              {notificationEnabled && (
                <>
                  <View className="h-[1px] bg-white/10 mx-4" />
                  <ListItem
                    icon={RefreshCw}
                    title="Thay đổi giờ nhắc"
                    titleColor="#FFFFFF"
                    subtitle={`Hiện tại: ${notificationTime}`}
                    subtitleColor="rgba(255,255,255,0.6)"
                    color="#A855F7"
                    onPress={() => setShowTimePicker(true)}
                  />
                </>
              )}
            </GlassCard>

            <View className="h-10" />
          </Animated.View>
        </View>
      </Modal>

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

      {/* Data Management Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={dataModalVisible}
        onRequestClose={() => setDataModalVisible(false)}
      >
        <View className={`flex-1 justify-end ${overlayClass}`}>
          <Animated.View
            {...panResponder.panHandlers}
            className={`w-full p-8 pt-4 rounded-t-[40px] border-t ${borderColor} overflow-hidden`}
            style={{
              transform: [{ translateY: pan.y }],
              backgroundColor: background,
            }}
          >
            {/* Drawer Handle */}
            <View className="items-center mb-6">
              <View
                className={`w-12 h-1.5 ${isLight ? "bg-black/10" : "bg-white/20"} rounded-full`}
              />
            </View>

            <View className="flex-row justify-between items-center mb-6">
              <Text
                style={{ color: isLight ? textColor : "#FFFFFF" }}
                className="text-xl font-extrabold"
              >
                Quản lý dữ liệu
              </Text>
              <TouchableOpacity
                onPress={() => setDataModalVisible(false)}
                className={`w-10 h-10 rounded-full items-center justify-center ${isLight ? "bg-black/5" : "bg-white/10"}`}
              >
                <X size={20} color={isLight ? iconColor : "#FFFFFF"} />
              </TouchableOpacity>
            </View>

            <View className="mb-8">
              <Text
                style={{
                  color: isLight ? subTextColor : "rgba(255,255,255,0.6)",
                }}
                className="text-[10px] font-black tracking-widest uppercase mb-4 ml-1"
              >
                Lưu trữ hiện tại
              </Text>
              <GlassCard
                className="p-4"
                intensity={isLight ? 40 : 25}
                borderRadius={20}
              >
                <View className="flex-row items-center">
                  <View className="w-12 h-12 rounded-2xl bg-green-500/20 items-center justify-center mr-4">
                    <Database size={24} color="#10B981" />
                  </View>
                  <View className="flex-1">
                    <Text
                      style={{ color: isLight ? textColor : "#FFFFFF" }}
                      className="font-bold text-base"
                    >
                      Cơ sở dữ liệu SQLite
                    </Text>
                    <Text
                      style={{
                        color: isLight ? subTextColor : "rgba(255,255,255,0.5)",
                      }}
                      className="text-xs"
                    >
                      Giao dịch, danh mục & tài khoản
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text
                      style={{ color: isLight ? textColor : "#FFFFFF" }}
                      className="font-black text-lg"
                    >
                      {dbSize.split(" ")[0]}
                    </Text>
                    <Text
                      style={{
                        color: isLight ? subTextColor : "rgba(255,255,255,0.5)",
                      }}
                      className="text-[10px] font-bold"
                    >
                      {dbSize.split(" ")[1]}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </View>

            <View className="mb-6">
              <Text
                style={{
                  color: isLight ? subTextColor : "rgba(255,255,255,0.6)",
                }}
                className="text-[10px] font-black tracking-widest uppercase mb-4 ml-1"
              >
                Xuất dữ liệu & Sao lưu
              </Text>

              <View className="gap-3">
                <TouchableOpacity
                  onPress={handleExportCSV}
                  disabled={isExporting}
                  activeOpacity={0.7}
                  className={`flex-row items-center p-4 ${isLight ? "bg-blue-500/5" : "bg-blue-500/10"} rounded-[20px] border ${isLight ? "border-blue-500/10" : "border-blue-500/20"}`}
                >
                  <View className="w-10 h-10 rounded-xl bg-blue-500/20 items-center justify-center mr-4">
                    <FileText size={20} color="#3B82F6" />
                  </View>
                  <View className="flex-1">
                    <Text className={`${textColor} font-bold text-sm`}>
                      Xuất báo cáo CSV
                    </Text>
                    <Text className={`${subTextColor} text-[10px]`}>
                      Dùng cho Excel, Google Sheets...
                    </Text>
                  </View>
                  {isExporting && (
                    <RefreshCw
                      size={16}
                      color="#3B82F6"
                      className="animate-spin"
                    />
                  )}
                </TouchableOpacity>

                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={handleBackup}
                    disabled={isBackingUp}
                    activeOpacity={0.7}
                    className={`flex-1 flex-row items-center p-4 ${isLight ? "bg-green-500/5" : "bg-green-500/10"} rounded-[20px] border ${isLight ? "border-green-500/10" : "border-green-500/20"}`}
                  >
                    <View className="w-10 h-10 rounded-xl bg-green-500/20 items-center justify-center mr-3">
                      <Download size={20} color="#10B981" />
                    </View>
                    <View className="flex-1">
                      <Text className={`${textColor} font-bold text-xs`}>
                        Sao lưu
                      </Text>
                      <Text className={`${subTextColor} text-[9px]`}>
                        Lưu file .db
                      </Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleRestore}
                    disabled={isRestoring}
                    activeOpacity={0.7}
                    className={`flex-1 flex-row items-center p-4 ${isLight ? "bg-orange-500/5" : "bg-orange-500/10"} rounded-[20px] border ${isLight ? "border-orange-500/10" : "border-orange-500/20"}`}
                  >
                    <View className="w-10 h-10 rounded-xl bg-orange-500/20 items-center justify-center mr-3">
                      <Upload size={20} color="#F59E0B" />
                    </View>
                    <View className="flex-1">
                      <Text className={`${textColor} font-bold text-xs`}>
                        Khôi phục
                      </Text>
                      <Text className={`${subTextColor} text-[9px]`}>
                        Từ file .db
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View className="mb-6">
              <Text
                style={{
                  color: isLight ? subTextColor : "rgba(255,255,255,0.6)",
                }}
                className="text-[10px] font-black tracking-widest uppercase mb-4 ml-1"
              >
                Tùy chọn nguy hiểm
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setDataModalVisible(false);
                  handleResetData();
                }}
                activeOpacity={0.7}
                className="flex-row items-center p-5 bg-red-500/10 rounded-[24px] border border-red-500/20"
              >
                <View className="w-12 h-12 rounded-2xl bg-red-500/20 items-center justify-center mr-4">
                  <Trash2 size={24} color="#EF4444" />
                </View>
                <View className="flex-1">
                  <Text className="text-red-500 font-bold text-base">
                    Xóa toàn bộ dữ liệu
                  </Text>
                  <Text className="text-red-500/60 text-xs mt-0.5">
                    Xóa vĩnh viễn tất cả thông tin trên máy
                  </Text>
                </View>
                <View className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center">
                  <ChevronRight size={18} color="#EF4444" />
                </View>
              </TouchableOpacity>
            </View>

            <View className="h-10" />
          </Animated.View>
        </View>
      </Modal>

      {showTimePicker && (
        <DateTimePicker
          value={(() => {
            const [h, m] = notificationTime.split(":").map(Number);
            const d = new Date();
            d.setHours(h, m, 0, 0);
            return d;
          })()}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={(event, date) => {
            setShowTimePicker(false);
            if (date) {
              handleTimeChange(event, date);
            }
          }}
        />
      )}

      {/* Version Features Dialog */}
      <Dialog
        visible={versionModalVisible}
        onClose={() => setVersionModalVisible(false)}
        onConfirm={() => setVersionModalVisible(false)}
        title={`Wally v${process.env.EXPO_PUBLIC_APP_VERSION}`}
        isDanger={false}
        hideCancel={true}
        confirmLabel="Tuyệt vời"
        icon={Sparkles}
        description={
          <View className="gap-5">
            <Text className={`${subTextColor} text-sm text-center mb-1`}>
              Phiên bản {process.env.EXPO_PUBLIC_APP_VERSION} mang đến khả năng
              làm chủ dữ liệu tuyệt vời hơn bao giờ hết!
            </Text>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-blue-500/20 items-center justify-center">
                <FileText size={18} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Xuất file CSV/Excel
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Xuất toàn bộ giao dịch ra tệp tin để quản lý bằng Excel hoặc
                  Google Sheets.
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-green-500/20 items-center justify-center">
                <Database size={18} color="#10B981" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Sao lưu & Khôi phục
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Hỗ trợ sao lưu ra tệp .db và khôi phục dữ liệu linh hoạt mà
                  không cần Internet.
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-purple-500/20 items-center justify-center">
                <PieChart size={18} color="#8B5CF6" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Báo cáo & Mục tiêu
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Cải thiện độ chính xác của dự báo tài chính và theo dõi tiết
                  kiệm.
                </Text>
              </View>
            </View>
          </View>
        }
      />

      {/* About Wally Dialog */}
      <Dialog
        visible={aboutModalVisible}
        onClose={() => setAboutModalVisible(false)}
        onConfirm={() => setAboutModalVisible(false)}
        title="Thông tin về ứng dụng"
        isDanger={false}
        hideCancel={true}
        confirmLabel="Đã hiểu"
        icon={Info}
        description={
          <ScrollView
            style={{ maxHeight: 400 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-6 pb-4">
              <Text className={`${subTextColor} text-sm text-center mb-2`}>
                Wally là trợ lý tài chính cá nhân toàn diện, giúp bạn làm chủ
                dòng tiền một cách thông minh và hiệu quả.
              </Text>

              <View className="gap-4">
                {[
                  {
                    icon: Wallet,
                    title: "Quản lý thu chi",
                    desc: "Ghi chép giao dịch nhanh chóng, phân loại thông minh.",
                    color: "#3B82F6",
                  },
                  {
                    icon: FileText,
                    title: "Xuất dữ liệu",
                    desc: "Xuất báo cáo CSV/Excel chuyên nghiệp để quản lý.",
                    color: "#10B981",
                  },
                  {
                    icon: Database,
                    title: "Sao lưu & Khôi phục",
                    desc: "Bảo vệ dữ liệu với tính năng sao lưu tệp tin .db.",
                    color: "#F59E0B",
                  },
                  {
                    icon: Cloud,
                    title: "Đồng bộ Cloud",
                    desc: "Sao lưu và đồng bộ dữ liệu an toàn trên mọi thiết bị.",
                    color: "#10B981",
                  },
                  {
                    icon: PieChart,
                    title: "Báo cáo chuyên sâu",
                    desc: "Phân tích biểu đồ và dự báo tài chính thông minh.",
                    color: "#EC4899",
                  },
                  {
                    icon: Target,
                    title: "Mục tiêu tiết kiệm",
                    desc: "Lập kế hoạch và theo dõi tiến độ cho các dự định lớn.",
                    color: "#F59E0B",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Bảo mật mã PIN",
                    desc: "Bảo vệ dữ liệu cá nhân của bạn tuyệt đối an toàn.",
                    color: "#8B5CF6",
                  },
                ].map((item, index) => (
                  <View key={index} className="flex-row gap-4 items-start">
                    <View
                      className="w-8 h-8 rounded-xl items-center justify-center"
                      style={{ backgroundColor: item.color + "15" }}
                    >
                      <item.icon size={16} color={item.color} />
                    </View>
                    <View className="flex-1">
                      <Text className={`${textColor} text-sm font-black`}>
                        {item.title}
                      </Text>
                      <Text className={`${subTextColor} text-[11px]`}>
                        {item.desc}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        }
      />
    </ImageBackground>
  );
}

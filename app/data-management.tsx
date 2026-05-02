import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { getDb } from "@/db/client";
import { seedData } from "@/db/seeds";
import { DataService } from "@/services/DataService";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as FileSystem from "expo-file-system/legacy";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  FileText,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function DataManagementScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { appTheme, fetchSettings } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const [dbSize, setDbSize] = useState("0 B");
  const [isExporting, setIsExporting] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);

  useEffect(() => {
    getDbSize();
  }, []);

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

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      await DataService.exportTransactionsToCSV();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t("common.success"), t("data.success_export"));
    } catch (error: any) {
      Alert.alert(t("common.error"), error.message || t("data.error_export"));
    } finally {
      setIsExporting(false);
    }
  };

  const handleBackup = async () => {
    try {
      setIsBackingUp(true);
      await DataService.backupDatabase();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t("common.success"), t("data.success_backup"));
    } catch (error: any) {
      Alert.alert(t("common.error"), error.message || t("data.error_backup"));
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
        Alert.alert(t("common.success"), t("data.success_restore"), [
          { text: "OK", onPress: () => fetchSettings() },
        ]);
        getDbSize();
      }
    } catch (error: any) {
      Alert.alert(t("common.error"), error.message || t("data.error_restore"));
    } finally {
      setIsRestoring(false);
    }
  };

  const handleResetData = async () => {
    try {
      const db = await getDb();
      await db.execAsync("DELETE FROM transactions");
      await db.execAsync("DELETE FROM budgets");
      await db.execAsync("DELETE FROM categories");
      await seedData();
      setResetModalVisible(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t("common.success"), t("data.success_clear"));
      getDbSize();
      fetchSettings();
    } catch (error) {
      console.error("Error resetting data:", error);
      Alert.alert(t("common.error"), t("data.error_clear"));
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      <View style={{ flex: 1 }}>
        <View className="px-6 pt-[60px] mb-8">
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center mr-4`}
            >
              <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
            <View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {t("data.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
              >
                {t("data.subtitle")}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Storage Info */}
          <View className="py-6">
            <View className="mb-4 flex-row items-center gap-2 ml-1">
              <View className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
              >
                {t("data.current_storage")}
              </Text>
            </View>

            <GlassCard
              intensity={isLight ? 70 : 30}
              className="p-1"
              borderRadius={28}
            >
              <View className="p-5 flex-row items-center">
                <View className="w-14 h-14 rounded-2xl bg-green-500/10 items-center justify-center mr-4">
                  <Database size={28} color="#10B981" />
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} font-black text-base`}>
                    {t("data.db_title")}
                  </Text>
                  <Text className={`${subTextColor} text-xs mt-0.5`}>
                    {t("data.db_desc")}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className={`${textColor} font-black text-xl`}>
                    {dbSize.split(" ")[0]}
                  </Text>
                  <Text className={`${subTextColor} text-[10px] font-bold`}>
                    {dbSize.split(" ")[1]}
                  </Text>
                </View>
              </View>
            </GlassCard>
          </View>

          {/* Export & Backup Actions */}
          <View className="mb-8">
            <View className="mb-6 flex-row items-center gap-2 ml-1">
              <View className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
              >
                {t("data.export_backup")}
              </Text>
            </View>

            <View className="gap-4">
              <TouchableOpacity
                onPress={handleExportCSV}
                disabled={isExporting}
                activeOpacity={0.7}
              >
                <GlassCard
                  intensity={isLight ? 70 : 30}
                  className="p-1"
                  borderRadius={28}
                >
                  <View className="p-4 flex-row items-center">
                    <View
                      className={`w-12 h-12 rounded-2xl ${isLight ? "bg-blue-500/10" : "bg-blue-500/20"} items-center justify-center mr-4`}
                    >
                      <FileText size={22} color="#3B82F6" />
                    </View>
                    <View className="flex-1">
                      <Text className={`${textColor} font-black text-base`}>
                        {t("data.export_csv")}
                      </Text>
                      <Text
                        className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider mt-0.5`}
                      >
                        {t("data.export_csv_desc")}
                      </Text>
                    </View>
                    <View
                      className={`w-8 h-8 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
                    >
                      {isExporting ? (
                        <RefreshCw
                          size={14}
                          color="#3B82F6"
                          className="animate-spin"
                        />
                      ) : (
                        <Download
                          size={14}
                          color={isLight ? "#3B82F6" : "#60A5FA"}
                        />
                      )}
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>

              <View className="flex-row gap-4">
                <TouchableOpacity
                  onPress={handleBackup}
                  disabled={isBackingUp}
                  className="flex-1"
                  activeOpacity={0.7}
                >
                  <GlassCard
                    intensity={isLight ? 70 : 30}
                    className="p-1"
                    borderRadius={28}
                  >
                    <View className="p-4 items-center">
                      <View
                        className={`w-12 h-12 rounded-2xl ${isLight ? "bg-green-500/10" : "bg-green-500/20"} items-center justify-center mb-3`}
                      >
                        <Download size={22} color="#10B981" />
                      </View>
                      <Text
                        className={`${textColor} font-black text-[13px] text-center`}
                      >
                        {t("data.backup")}
                      </Text>
                      <Text
                        className={`${subTextColor} text-[8px] font-bold uppercase tracking-widest mt-1 text-center`}
                      >
                        {t("data.backup_desc")}
                      </Text>
                    </View>
                  </GlassCard>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleRestore}
                  disabled={isRestoring}
                  className="flex-1"
                  activeOpacity={0.7}
                >
                  <GlassCard
                    intensity={isLight ? 70 : 30}
                    className="p-1"
                    borderRadius={28}
                  >
                    <View className="p-4 items-center">
                      <View
                        className={`w-12 h-12 rounded-2xl ${isLight ? "bg-orange-500/10" : "bg-orange-500/20"} items-center justify-center mb-3`}
                      >
                        <Upload size={22} color="#F59E0B" />
                      </View>
                      <Text
                        className={`${textColor} font-black text-[13px] text-center`}
                      >
                        {t("data.restore")}
                      </Text>
                      <Text
                        className={`${subTextColor} text-[8px] font-bold uppercase tracking-widest mt-1 text-center`}
                      >
                        {t("data.restore_desc")}
                      </Text>
                    </View>
                  </GlassCard>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Danger Zone */}
          <View className="mb-10">
            <View className="mb-4 flex-row items-center gap-2 ml-1">
              <View className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
              >
                {t("data.danger_zone")}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setResetModalVisible(true)}
              activeOpacity={0.7}
            >
              <GlassCard
                intensity={10}
                className="p-1 border border-red-500/20"
                borderRadius={28}
              >
                <View className="p-5 flex-row items-center">
                  <View className="w-14 h-14 rounded-2xl bg-red-500/10 items-center justify-center mr-4">
                    <Trash2 size={28} color="#EF4444" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-red-500 font-black text-base">
                      {t("data.clear_all")}
                    </Text>
                    <Text className="text-red-500/60 text-[10px] font-bold uppercase tracking-wider mt-1">
                      {t("data.clear_all_desc")}
                    </Text>
                  </View>
                  <ChevronRight size={20} color="#EF444430" />
                </View>
              </GlassCard>
            </TouchableOpacity>
          </View>

          <View className="h-10" />
        </ScrollView>

        {/* Reset Confirmation Dialog */}
        <Dialog
          visible={resetModalVisible}
          onClose={() => setResetModalVisible(false)}
          onConfirm={handleResetData}
          title={t("data.clear_confirm_title")}
          description={t("data.clear_confirm_desc")}
          confirmLabel={t("data.clear_confirm_btn")}
          isDanger={true}
          icon={ShieldAlert}
        />
      </View>
    </ImageBackground>
  );
}

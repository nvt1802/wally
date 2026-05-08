import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { LocationService } from "@/services/LocationService";
import { SyncService } from "@/services/SyncService";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  ChevronLeft,
  CloudSync,
  Edit2,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function GeofenceSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { appTheme } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const [geofences, setGeofences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [selectedGeofence, setSelectedGeofence] = useState<any>(null);
  const [editedName, setEditedName] = useState("");

  useEffect(() => {
    loadGeofences();
  }, []);

  const loadGeofences = async () => {
    setLoading(true);
    const list = await LocationService.getGeofencesList();
    setGeofences(list);
    setLoading(false);
  };

  const handleDelete = (id: string, name: string) => {
    setSelectedGeofence({ id, name });
    setDeleteDialogVisible(true);
  };

  const confirmDelete = async () => {
    if (!selectedGeofence) return;

    const success = await LocationService.removeGeofence(selectedGeofence.id);
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      loadGeofences();
      SyncService.sync();
    }
    setDeleteDialogVisible(false);
    setSelectedGeofence(null);
  };

  const handleEdit = (geofence: any) => {
    setSelectedGeofence(geofence);
    setEditedName(geofence.name);
    setEditDialogVisible(true);
  };

  const confirmEdit = async () => {
    if (!selectedGeofence || !editedName.trim()) return;

    const success = await LocationService.updateGeofenceName(
      selectedGeofence.id,
      editedName.trim(),
    );

    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      loadGeofences();
      SyncService.sync();
    }
    setEditDialogVisible(false);
    setSelectedGeofence(null);
    setEditedName("");
  };

  const handleSync = async () => {
    setSyncing(true);
    await SyncService.sync(true);
    await loadGeofences();
    setSyncing(false);
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />

      <View className="px-6 pt-[60px] mb-8">
        <View className="flex-row items-center justify-between">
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
                {t("settings.manage_locations", "Quản lý vị trí")}
              </Text>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
              >
                {t("settings.smart_reminders", "Nhắc nhở thông minh")}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSync}
            disabled={syncing}
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
          >
            {syncing ? (
              <ActivityIndicator size="small" color="#3B82F6" />
            ) : (
              <CloudSync size={20} color="#3B82F6" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {loading ? (
          <View className="py-20 items-center justify-center">
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : geofences.length === 0 ? (
          <View className="py-20 items-center justify-center">
            <View
              className={`w-20 h-20 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center mb-4`}
            >
              <MapPin size={40} color={isLight ? "#CBD5E1" : "#475569"} />
            </View>
            <Text className={`${subTextColor} text-center font-medium`}>
              {t("settings.location_list_empty", "Bạn chưa lưu vị trí nào.")}
            </Text>
          </View>
        ) : (
          <View className="gap-4">
            {geofences.map((item) => (
              <GlassCard
                key={item.id}
                className="p-4"
                intensity={isLight ? 80 : 30}
                borderRadius={24}
              >
                <View className="flex-row items-center">
                  <View
                    className={`w-12 h-12 rounded-2xl ${isLight ? "bg-blue-500/10" : "bg-blue-500/20"} items-center justify-center mr-4`}
                  >
                    <MapPin size={24} color="#3B82F6" />
                  </View>
                  <View className="flex-1">
                    <Text
                      className={`${textColor} font-bold text-lg`}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text
                      className={`${subTextColor} text-xs mt-1`}
                      numberOfLines={1}
                    >
                      {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleEdit(item)}
                    className={`w-10 h-10 rounded-full ${isLight ? "bg-blue-500/5" : "bg-blue-500/10"} items-center justify-center ml-2`}
                  >
                    <Edit2 size={18} color="#3B82F6" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(item.id, item.name)}
                    className={`w-10 h-10 rounded-full ${isLight ? "bg-red-500/5" : "bg-red-500/10"} items-center justify-center ml-2`}
                  >
                    <Trash2 size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            ))}
          </View>
        )}

        <View className="mt-8 mb-10">
          <View className="flex-row items-start gap-3 bg-blue-500/5 p-4 rounded-2xl border border-blue-500/10">
            <View className="mt-0.5">
              <RefreshCw size={14} color="#3B82F6" />
            </View>
            <View className="flex-1">
              <Text className={`${subTextColor} text-[12px] leading-5`}>
                {t(
                  "settings.manage_locations_desc",
                  "Danh sách các địa điểm bạn đã lưu để nhận nhắc nhở ghi chép. Dữ liệu này được đồng bộ an toàn lên Cloud.",
                )}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <Dialog
        visible={deleteDialogVisible}
        onClose={() => setDeleteDialogVisible(false)}
        onConfirm={confirmDelete}
        title={t("settings.delete_location_title", "Xóa vị trí?")}
        description={t(
          "settings.delete_location_desc",
          "Wally sẽ không nhắc nhở bạn khi rời khỏi khu vực này nữa.",
        )}
        confirmLabel={t("common.delete", "Xóa")}
        isDanger={true}
        icon={ShieldAlert}
      />

      <Dialog
        visible={editDialogVisible}
        onClose={() => setEditDialogVisible(false)}
        onConfirm={confirmEdit}
        title={t("settings.edit_location_title", "Sửa tên vị trí")}
        description={
          <View className="w-full mt-4">
            <TextInput
              value={editedName}
              onChangeText={setEditedName}
              placeholder={t("settings.location_name_placeholder", "Tên vị trí")}
              placeholderTextColor={isLight ? "#94a3b8" : "#475569"}
              autoFocus
              className={`w-full p-4 rounded-2xl border ${isLight ? "bg-slate-50 border-slate-200 text-slate-900" : "bg-slate-800 border-slate-700 text-white"} font-bold`}
            />
          </View>
        }
        confirmLabel={t("common.save", "Lưu")}
        isDanger={false}
        icon={Edit2}
      />
    </ImageBackground>
  );
}

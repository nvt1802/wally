import { GlassCard } from "@/components/ui/GlassCard";
import { Cloud, LogOut, RefreshCw, UserCircle } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";
import { SettingsListItem } from "./SettingsListItem";

interface CloudSyncProps {
  user: any;
  isLight: boolean;
  isSyncing: boolean;
  lastSync: string | null;
  onSync: () => void;
  onLogin: () => void;
  onLogout: () => void;
  onManage?: () => void;
  textColor: string;
  subTextColor: string;
  text: string;
  subText: string;
}

export const CloudSync = ({
  user,
  isLight,
  isSyncing,
  lastSync,
  onSync,
  onLogin,
  onLogout,
  onManage,
  textColor,
  subTextColor,
  text,
  subText,
}: CloudSyncProps) => {
  const { t } = useTranslation();

  return (
    <>
      <View className="flex-row items-center gap-2 mb-4 ml-1">
        <View
          className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-blue-600" : "bg-blue-400/40"}`}
        />
        <Text
          className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
        >
          {t("settings.cloud_sync")}
        </Text>
      </View>

      <GlassCard
        className="mb-8 p-1"
        intensity={isLight ? 80 : 30}
        borderRadius={24}
      >
        {user ? (
          <>
            <SettingsListItem
              icon={UserCircle}
              title={user.displayName || t("settings.wally_user")}
              subtitle={user.email}
              color="#10B981"
              isLight={isLight}
              text={text}
              subText={subText}
              imageUri={user.photoURL}
              rightElement={
                <TouchableOpacity
                  onPress={onLogout}
                  className="p-2 bg-red-500/10 rounded-xl"
                >
                  <LogOut size={16} color="#EF4444" />
                </TouchableOpacity>
              }
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={RefreshCw}
              title={t("settings.sync_now")}
              subtitle={
                lastSync
                  ? t("settings.last_sync", { time: lastSync })
                  : t("settings.never_synced")
              }
              color="#5B7FFF"
              onPress={onSync}
              isLight={isLight}
              text={text}
              subText={subText}
              rightElement={
                <Text
                  className={`${isSyncing ? "text-blue-400" : subTextColor} text-xs font-bold`}
                >
                  {isSyncing
                    ? t("settings.syncing")
                    : t("settings.tap_to_sync")}
                </Text>
              }
            />
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
            />
            <SettingsListItem
              icon={Cloud}
              title={t("settings.manage_sync", "Trung tâm điều khiển")}
              subtitle={t(
                "settings.manage_sync_desc",
                "Quản lý thiết bị & đồng bộ",
              )}
              color="#A855F7"
              onPress={onManage}
              isLight={isLight}
              text={text}
              subText={subText}
            />
          </>
        ) : (
          <SettingsListItem
            icon={Cloud}
            title={t("settings.login_to_sync")}
            subtitle={t("settings.sync_desc")}
            color="#5B7FFF"
            isLight={isLight}
            text={text}
            subText={subText}
            onPress={onLogin}
          />
        )}
      </GlassCard>
    </>
  );
};

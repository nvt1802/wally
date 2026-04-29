import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { GlassCard } from "@/components/ui/GlassCard";
import { SettingsListItem } from "./SettingsListItem";
import { UserCircle, LogOut, RefreshCw, Cloud } from "lucide-react-native";

interface CloudSyncProps {
  user: any;
  isLight: boolean;
  isSyncing: boolean;
  lastSync: string | null;
  onSync: () => void;
  onLogin: () => void;
  onLogout: () => void;
  textColor: string;
  subTextColor: string;
  text: string;
  subText: string;
}

export const CloudSync: React.FC<CloudSyncProps> = ({
  user,
  isLight,
  isSyncing,
  lastSync,
  onSync,
  onLogin,
  onLogout,
  textColor,
  subTextColor,
  text,
  subText,
}) => {
  return (
    <>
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
            <SettingsListItem
              icon={UserCircle}
              title={user.displayName || "Người dùng Wally"}
              subtitle={user.email}
              color="#10B981"
              isLight={isLight}
              text={text}
              subText={subText}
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
              title="Đồng bộ ngay"
              subtitle={
                lastSync
                  ? `Đồng bộ lần cuối: ${lastSync}`
                  : "Chưa từng đồng bộ"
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
                  {isSyncing ? "Đang đồng bộ..." : "Nhấn để đồng bộ"}
                </Text>
              }
            />
          </>
        ) : (
          <SettingsListItem
            icon={Cloud}
            title="Đăng nhập để đồng bộ"
            subtitle="Dữ liệu của bạn sẽ được lưu trữ an toàn"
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

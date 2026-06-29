import { GlassCard } from "@/components/ui/GlassCard";
import { LinearGradient } from "expo-linear-gradient";
import {
  Cloud,
  Coins,
  Languages,
  Palette,
  PieChart,
  RefreshCw,
  Rocket,
} from "lucide-react-native";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

interface QuickTileProps {
  icon: any;
  title: string;
  color: string;
  onPress?: () => void;
  isLight: boolean;
  textColor: string;
}

const QuickTile: React.FC<QuickTileProps> = ({
  icon: Icon,
  title,
  color,
  onPress,
  isLight,
  textColor,
}) => (
  <TouchableOpacity
    onPress={onPress}
    className="w-[31%] mb-3.5"
    activeOpacity={0.75}
  >
    <GlassCard
      intensity={isLight ? 75 : 20}
      className="items-center py-4 px-2"
      borderRadius={22}
      style={{
        borderWidth: 1,
        borderColor: isLight
          ? "rgba(15, 23, 42, 0.04)"
          : "rgba(255, 255, 255, 0.06)",
      }}
    >
      <LinearGradient
        colors={[color + "25", color + "05"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 44,
          height: 44,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 6,
          borderWidth: 1,
          borderColor: color + "15",
        }}
      >
        <Icon size={20} color={color} />
      </LinearGradient>
      <Text
        className={`${textColor} text-[9px] font-black uppercase tracking-wider text-center mt-1`}
        numberOfLines={1}
        style={{ opacity: 0.85 }}
      >
        {title}
      </Text>
    </GlassCard>
  </TouchableOpacity>
);

interface QuickActionsProps {
  isLight: boolean;
  textColor: string;
  user: any;
  isSyncing: boolean;
  onAction: (action: string) => void;
}

export const QuickActions = ({
  isLight,
  textColor,
  user,
  isSyncing,
  onAction,
}: QuickActionsProps) => {
  const { t } = useTranslation();
  const isCloudActionSync = !!user;

  return (
    <View className="flex-row flex-wrap justify-between mb-4">
      <QuickTile
        icon={Coins}
        title={t("settings.quick_gold")}
        color="#EAB308"
        onPress={() => onAction("gold")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Languages}
        title={t("settings.language")}
        color="#3B82F6"
        onPress={() => onAction("language")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={isCloudActionSync ? RefreshCw : Cloud}
        title={
          isCloudActionSync
            ? isSyncing
              ? t("common.syncing", "Đang đồng bộ...")
              : t("common.sync", "Đồng bộ")
            : t("settings.quick_backup")
        }
        color="#10B981"
        onPress={() => onAction(isCloudActionSync ? "sync" : "backup")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Palette}
        title={t("settings.quick_appearance")}
        color="#F59E0B"
        onPress={() => onAction("theme")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={PieChart}
        title={t("settings.quick_reports")}
        color="#EC4899"
        onPress={() => onAction("reports")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Rocket}
        title={t("settings.quick_update", "Cập nhật")}
        color="#8B5CF6"
        onPress={() => onAction("update")}
        isLight={isLight}
        textColor={textColor}
      />
    </View>
  );
};

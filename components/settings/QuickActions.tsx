import { GlassCard } from "@/components/ui/GlassCard";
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
    className="w-[31%] mb-4"
    activeOpacity={0.7}
  >
    <GlassCard
      intensity={isLight ? 80 : 30}
      className="items-center py-4 px-1"
      borderRadius={20}
    >
      <View
        className="w-10 h-10 rounded-2xl items-center justify-center mb-2"
        style={{ backgroundColor: color + "15" }}
      >
        <Icon size={20} color={color} />
      </View>
      <Text
        className={`${textColor} text-[9px] font-bold text-center opacity-80`}
        numberOfLines={2}
        style={{ height: 24, textAlignVertical: "center" }}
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
    <View className="flex-row flex-wrap justify-between mb-8">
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
        color="#5B7FFF"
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

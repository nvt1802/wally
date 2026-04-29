import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  TrendingUp,
  FileText,
  Cloud,
  Palette,
  PieChart,
  Bell,
} from "lucide-react-native";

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

interface QuickActionsProps {
  isLight: boolean;
  textColor: string;
  onAction: (action: string) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  isLight,
  textColor,
  onAction,
}) => {
  return (
    <View className="flex-row flex-wrap justify-between mb-8">
      <QuickTile
        icon={TrendingUp}
        title="Tỷ giá"
        color="#EAB308"
        onPress={() => onAction("gold")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={FileText}
        title="Xuất File"
        color="#5B7FFF"
        onPress={() => onAction("export")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Cloud}
        title="Sao lưu"
        color="#10B981"
        onPress={() => onAction("backup")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Palette}
        title="Giao diện"
        color="#F59E0B"
        onPress={() => onAction("theme")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={PieChart}
        title="Báo cáo"
        color="#EC4899"
        onPress={() => onAction("reports")}
        isLight={isLight}
        textColor={textColor}
      />
      <QuickTile
        icon={Bell}
        title="Thông báo"
        color="#8B5CF6"
        onPress={() => onAction("notify")}
        isLight={isLight}
        textColor={textColor}
      />
    </View>
  );
};

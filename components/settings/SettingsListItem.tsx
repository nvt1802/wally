import { ChevronRight } from "lucide-react-native";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface SettingsListItemProps {
  icon: any;
  title: string;
  subtitle?: string;
  color: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  titleColor?: string;
  subtitleColor?: string;
  isLight: boolean;
  text?: string;
  subText?: string;
  imageUri?: string | null;
}

export const SettingsListItem: React.FC<SettingsListItemProps> = ({
  icon: Icon,
  title,
  subtitle,
  color,
  onPress,
  rightElement,
  titleColor,
  subtitleColor,
  isLight,
  text,
  subText,
  imageUri,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress || (() => {})}
      className="flex-row items-center justify-between p-4 mb-3"
      activeOpacity={0.7}
      disabled={!onPress && !rightElement}
    >
      <View className="flex-row items-center flex-1">
        <View
          className="w-10 h-10 rounded-xl items-center justify-center mr-4 overflow-hidden"
          style={{ backgroundColor: color + "10" }}
        >
          {imageUri ? (
            <Image source={{ uri: imageUri }} className="w-full h-full" />
          ) : (
            <Icon size={20} color={color} />
          )}
        </View>
        <View className="flex-1">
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
};

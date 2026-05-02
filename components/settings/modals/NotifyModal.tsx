import { GlassCard } from "@/components/ui/GlassCard";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Bell, RefreshCw, X } from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Modal,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SettingsListItem } from "../SettingsListItem";

interface NotifyModalProps {
  visible: boolean;
  onClose: () => void;
  notificationEnabled: boolean;
  notificationTime: string;
  updateNotificationEnabled: (value: boolean) => Promise<void>;
  onScheduleReminder: (h: number, m: number) => Promise<any>;
  onCancelReminders: () => Promise<void>;
  showTimePicker: boolean;
  onShowTimePicker: (value: boolean) => void;
  onTimeChange: (event: any, date?: Date) => void;
  panResponder: any;
  pan: Animated.ValueXY;
  themeProps: {
    textColor: string;
    subTextColor: string;
    isLight: boolean;
    borderColor: string;
    overlayClass: string;
    background: string;
    text: string;
    subText: string;
  };
}

export const NotifyModal: React.FC<NotifyModalProps> = ({
  visible,
  onClose,
  notificationEnabled,
  notificationTime,
  updateNotificationEnabled,
  onScheduleReminder,
  onCancelReminders,
  showTimePicker,
  onShowTimePicker,
  onTimeChange,
  panResponder,
  pan,
  themeProps,
}) => {
  const { t } = useTranslation();
  const { isLight, borderColor, overlayClass, background, text, subText } =
    themeProps;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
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
            <Text style={{ color: "#FFFFFF" }} className="text-2xl font-black">
              {t("settings.notify")}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="p-2 bg-white/10 rounded-full"
            >
              <X size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <GlassCard className="p-1 mb-6" intensity={40} borderRadius={24}>
            <SettingsListItem
              icon={Bell}
              title={t("settings.daily_reminder")}
              titleColor="#FFFFFF"
              subtitle={
                notificationEnabled
                  ? t("settings.reminder_on", { time: notificationTime })
                  : t("settings.reminder_off")
              }
              subtitleColor="rgba(255,255,255,0.6)"
              color="#A855F7"
              isLight={isLight}
              text={text}
              subText={subText}
              rightElement={
                <Switch
                  value={notificationEnabled}
                  onValueChange={async (value) => {
                    await updateNotificationEnabled(value);
                    if (value) {
                      const [h, m] = notificationTime.split(":").map(Number);
                      await onScheduleReminder(h, m);
                    } else {
                      await onCancelReminders();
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
                <SettingsListItem
                  icon={RefreshCw}
                  title={t("settings.change_reminder_time")}
                  titleColor="#FFFFFF"
                  subtitle={t("settings.current_time", {
                    time: notificationTime,
                  })}
                  subtitleColor="rgba(255,255,255,0.6)"
                  color="#A855F7"
                  onPress={() => onShowTimePicker(true)}
                  isLight={isLight}
                  text={text}
                  subText={subText}
                />
              </>
            )}
          </GlassCard>

          <View className="h-10" />
        </Animated.View>
      </View>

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
            onShowTimePicker(false);
            if (date) {
              onTimeChange(event, date);
            }
          }}
        />
      )}
    </Modal>
  );
};

import { SettingsListItem } from "@/components/settings/SettingsListItem";
import { GlassCard } from "@/components/ui/GlassCard";
import { NotificationService } from "@/services/NotificationService";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Stack, useRouter } from "expo-router";
import { Bell, ChevronLeft, RefreshCw } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  StatusBar,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function NotificationsSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    appTheme,
    notificationEnabled,
    notificationTime,
    updateNotificationEnabled,
    updateNotificationTime,
  } = useSettingsStore();
  const { textColor, subTextColor, isLight, text, subText } = useThemeColors();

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

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />

      <View className="px-6 pt-[60px] mb-8">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center mr-4`}
          >
            <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
          </TouchableOpacity>
          <View>
            <Text className={`${textColor} text-3xl font-black tracking-tight`}>
              {t("settings.notify")}
            </Text>
            <Text
              className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
            >
              {t("settings.daily_reminder")}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <GlassCard
          className="p-1 mb-6"
          intensity={isLight ? 80 : 30}
          borderRadius={24}
        >
          <SettingsListItem
            icon={Bell}
            title={t("settings.daily_reminder")}
            subtitle={
              notificationEnabled
                ? t("settings.reminder_on", { time: notificationTime })
                : t("settings.reminder_off")
            }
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
              <View
                className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/5"} mx-4`}
              />
              <SettingsListItem
                icon={RefreshCw}
                title={t("settings.change_reminder_time")}
                subtitle={t("settings.current_time", {
                  time: notificationTime,
                })}
                color="#A855F7"
                onPress={() => setShowTimePicker(true)}
                isLight={isLight}
                text={text}
                subText={subText}
              />
            </>
          )}
        </GlassCard>
      </ScrollView>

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
          onChange={handleTimeChange}
        />
      )}
    </ImageBackground>
  );
}

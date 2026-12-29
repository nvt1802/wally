import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Check if running in Expo Go
const isExpoGo = Constants.appOwnership === "expo";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  static async requestPermissions() {
    if (Platform.OS === "web") return false;

    try {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (Platform.OS === "android" && !isExpoGo) {
        // Channels are only fully supported in development builds for Android push/local features
        await Notifications.setNotificationChannelAsync("daily-reminders", {
          name: "Nhắc nhở hằng ngày",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#FF231F7C",
        });
      }

      return finalStatus === "granted";
    } catch (error) {
      console.warn(
        "Notification permissions error (likely Expo Go limitation):",
        error,
      );
      return false;
    }
  }

  static async scheduleDailyReminder(hour: number, minute: number) {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();

      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return false;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Đã đến lúc ghi chép chi tiêu! 📝",
          body: "Đừng quên dành 1 phút để cập nhật các giao dịch hôm nay của bạn nhé.",
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger: {
          hour,
          minute,
          repeats: true,
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
        } as any,
      });

      return true;
    } catch (error) {
      console.error("Failed to schedule notification:", error);
      return false;
    }
  }

  static async cancelAllReminders() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Failed to cancel notifications:", error);
    }
  }

  static async sendDailyLimitAlert(title: string, body: string) {
    if (Platform.OS === "web") return;
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return;

      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.MAX,
        },
        trigger: null,
      });
    } catch (error) {
      console.warn("Failed to send daily limit notification:", error);
    }
  }
}

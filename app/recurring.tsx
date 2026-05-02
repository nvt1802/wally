import { GlassCard } from "@/components/ui/GlassCard";
import { useRecurringStore } from "@/store/useRecurringStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatCurrency } from "@/utils/format";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { format, parseISO } from "date-fns";
import { Stack, useRouter } from "expo-router";
import {
  Bell,
  ChevronLeft,
  Clock,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function RecurringScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    recurringTransactions,
    fetchRecurring,
    deleteRecurring,
    toggleRecurring,
  } = useRecurringStore();

  useEffect(() => {
    fetchRecurring();
  }, [fetchRecurring]);
  const { appTheme } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const getFrequencyLabel = (freq: string) => {
    switch (freq) {
      case "daily":
        return t("recurring.daily_label");
      case "weekly":
        return t("recurring.weekly_label");
      case "monthly":
        return t("recurring.monthly_label");
      case "yearly":
        return t("recurring.yearly_label");
      default:
        return freq;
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
      <View style={{ flex: 1 }}>
        <View className="px-6 pt-[60px] mb-8">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => router.back()}
                className={`w-10 h-10 items-center justify-center rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} mr-4`}
              >
                <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
              </TouchableOpacity>
              <View>
                <Text
                  className={`${textColor} text-3xl font-black tracking-tight`}
                >
                  {t("recurring.title")}
                </Text>
                <Text
                  className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
                >
                  {t("recurring.subtitle")}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/add")}
              className="w-12 h-12 rounded-2xl bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/50"
            >
              <Plus size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Summary Card */}
          <GlassCard
            intensity={isLight ? 60 : 20}
            className="p-6 mb-8 mt-4"
            borderRadius={32}
          >
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-10 h-10 rounded-2xl bg-blue-500 items-center justify-center">
                <RefreshCw size={20} color="white" />
              </View>
              <View>
                <Text
                  className={`${subTextColor} text-xs font-bold uppercase tracking-widest`}
                >
                  {t("recurring.tracking_status")}
                </Text>
                <Text className={`${textColor} text-2xl font-black`}>
                  {t("recurring.transactions_count", {
                    count: recurringTransactions.filter((r) => r.isActive)
                      .length,
                  })}
                </Text>
              </View>
            </View>
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/10"} my-4`}
            />
            <View className="flex-row justify-between">
              <View>
                <Text
                  className={`${subTextColor} text-[10px] font-bold uppercase`}
                >
                  {t("recurring.total_expected_this_month")}
                </Text>
                <Text className="text-blue-500 text-lg font-black">
                  {formatCurrency(
                    recurringTransactions.reduce(
                      (acc, curr) => acc + (curr.isActive ? curr.amount : 0),
                      0,
                    ),
                  )}
                </Text>
              </View>
              <View className="items-end">
                <TouchableOpacity
                  className={`flex-row items-center gap-1 ${isLight ? "bg-black/5" : "bg-white/5"} px-3 py-1.5 rounded-full`}
                >
                  <Bell size={12} color="#60A5FA" />
                  <Text className="text-blue-400 text-[10px] font-bold">
                    {t("recurring.reminder")}: {t("recurring.on")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </GlassCard>

          <Text
            className={`${subTextColor} text-xs font-black uppercase tracking-widest mb-4 ml-2`}
          >
            {t("recurring.subscriptions_list")}
          </Text>

          {recurringTransactions.length === 0 ? (
            <View className="items-center py-20">
              <Text className={`${subTextColor} text-sm font-bold opacity-30`}>
                {t("recurring.no_recurring")}
              </Text>
            </View>
          ) : (
            recurringTransactions.map((item) => (
              <GlassCard
                key={item.id}
                intensity={item.isActive ? 25 : 10}
                className="p-5 mb-4"
                borderRadius={24}
              >
                <View className="flex-row justify-between items-start mb-4">
                  <View className="flex-row items-center gap-3">
                    <View
                      className={`w-12 h-12 rounded-2xl items-center justify-center ${item.isActive ? (isLight ? "bg-blue-500/10" : "bg-white/10") : isLight ? "bg-black/5" : "bg-white/5"}`}
                    >
                      <Clock
                        size={24}
                        color={
                          item.isActive
                            ? "#60A5FA"
                            : isLight
                              ? "rgba(0,0,0,0.1)"
                              : "rgba(255,255,255,0.2)"
                        }
                      />
                    </View>
                    <View>
                      <Text
                        className={`font-black text-base ${item.isActive ? textColor : subTextColor + " opacity-50"}`}
                      >
                        {item.note || t("recurring.no_note")}
                      </Text>
                      <View className="flex-row items-center gap-2">
                        <Text className="text-blue-400 text-[10px] font-black uppercase">
                          {getFrequencyLabel(item.frequency)}
                        </Text>
                        <Text className={`${subTextColor} opacity-20`}>•</Text>
                        <Text
                          className={`${subTextColor} text-[10px] font-bold opacity-60`}
                        >
                          {t("recurring.next_period")}:{" "}
                          {format(parseISO(item.nextDate), "dd/MM/yyyy")}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text
                    className={`font-black text-lg ${item.isActive ? (item.type === "income" ? "text-green-500" : "text-red-500") : subTextColor + " opacity-30"}`}
                  >
                    {item.type === "income" ? "+" : "-"}
                    {formatCurrency(item.amount)}
                  </Text>
                </View>

                <View
                  className={`flex-row justify-between items-center pt-4 border-t ${isLight ? "border-black/5" : "border-white/5"}`}
                >
                  <View className="flex-row gap-2">
                    <TouchableOpacity
                      onPress={() => toggleRecurring(item.id, !item.isActive)}
                      className={`w-10 h-10 rounded-xl items-center justify-center ${item.isActive ? "bg-amber-500/10" : "bg-green-500/10"}`}
                    >
                      {item.isActive ? (
                        <Pause size={18} color="#F59E0B" />
                      ) : (
                        <Play size={18} color="#10B981" />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => deleteRecurring(item.id)}
                      className="w-10 h-10 rounded-xl items-center justify-center bg-red-500/10"
                    >
                      <Trash2 size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>

                  <View className="items-end">
                    <Text
                      className={`${subTextColor} text-[9px] font-bold uppercase mb-1 opacity-40`}
                    >
                      {t("recurring.status")}
                    </Text>
                    <View
                      className={`px-3 py-1 rounded-full ${item.isActive ? (isLight ? "bg-green-500/10" : "bg-green-500/20") : isLight ? "bg-black/5" : "bg-white/5"}`}
                    >
                      <Text
                        className={`text-[10px] font-black ${item.isActive ? "text-green-500" : subTextColor + " opacity-30"}`}
                      >
                        {item.isActive
                          ? t("recurring.active")
                          : t("recurring.paused")}
                      </Text>
                    </View>
                  </View>
                </View>
              </GlassCard>
            ))
          )}

          <View className="h-10" />
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

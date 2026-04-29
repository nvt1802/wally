import { GlassCard } from "@/components/ui/GlassCard";
import { useRecurringStore } from "@/store/useRecurringStore";
import { formatCurrency } from "@/utils/format";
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
import {
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RecurringScreen() {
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
  const bgColor = "#0F172A";

  const getFrequencyLabel = (freq: string) => {
    switch (freq) {
      case "daily":
        return "Hàng ngày";
      case "weekly":
        return "Hàng tuần";
      case "monthly":
        return "Hàng tháng";
      case "yearly":
        return "Hàng năm";
      default:
        return freq;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View className="px-6 py-4 flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full bg-white/10"
          >
            <ChevronLeft size={20} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-lg font-black">
            Giao dịch định kỳ
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/add")}
            className="w-10 h-10 items-center justify-center rounded-full bg-blue-500"
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Summary Card */}
          <GlassCard intensity={20} className="p-6 mb-8 mt-4" borderRadius={32}>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-10 h-10 rounded-2xl bg-blue-500 items-center justify-center">
                <RefreshCw size={20} color="white" />
              </View>
              <View>
                <Text className="text-white/60 text-xs font-bold uppercase tracking-widest">
                  Đang theo dõi
                </Text>
                <Text className="text-white text-2xl font-black">
                  {recurringTransactions.filter((r) => r.isActive).length} Giao
                  dịch
                </Text>
              </View>
            </View>
            <View className="h-[1px] bg-white/10 my-4" />
            <View className="flex-row justify-between">
              <View>
                <Text className="text-white/40 text-[10px] font-bold uppercase">
                  Tổng dự kiến tháng này
                </Text>
                <Text className="text-blue-400 text-lg font-black">
                  {formatCurrency(
                    recurringTransactions.reduce(
                      (acc, curr) => acc + (curr.isActive ? curr.amount : 0),
                      0,
                    ),
                  )}
                </Text>
              </View>
              <View className="items-end">
                <TouchableOpacity className="flex-row items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full">
                  <Bell size={12} color="#60A5FA" />
                  <Text className="text-blue-400 text-[10px] font-bold">
                    Nhắc nhở: BẬT
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </GlassCard>

          <Text className="text-white/60 text-xs font-black uppercase tracking-widest mb-4 ml-2">
            Danh sách Subscriptions
          </Text>

          {recurringTransactions.length === 0 ? (
            <View className="items-center py-20">
              <Text className="text-white/20 text-sm font-bold">
                Chưa có giao dịch định kỳ nào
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
                      className={`w-12 h-12 rounded-2xl items-center justify-center ${item.isActive ? "bg-white/10" : "bg-white/5"}`}
                    >
                      <Clock
                        size={24}
                        color={
                          item.isActive ? "#60A5FA" : "rgba(255,255,255,0.2)"
                        }
                      />
                    </View>
                    <View>
                      <Text
                        className={`font-black text-base ${item.isActive ? "text-white" : "text-white/40"}`}
                      >
                        {item.note || "Không có ghi chú"}
                      </Text>
                      <View className="flex-row items-center gap-2">
                        <Text className="text-blue-400 text-[10px] font-black uppercase">
                          {getFrequencyLabel(item.frequency)}
                        </Text>
                        <Text className="text-white/20">•</Text>
                        <Text className="text-white/40 text-[10px] font-bold">
                          Kỳ tới:{" "}
                          {format(parseISO(item.nextDate), "dd/MM/yyyy")}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Text
                    className={`font-black text-lg ${item.isActive ? (item.type === "income" ? "text-green-400" : "text-red-400") : "text-white/20"}`}
                  >
                    {item.type === "income" ? "+" : "-"}
                    {formatCurrency(item.amount)}
                  </Text>
                </View>

                <View className="flex-row justify-between items-center pt-4 border-t border-white/5">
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
                    <Text className="text-white/20 text-[9px] font-bold uppercase mb-1">
                      Trạng thái
                    </Text>
                    <View
                      className={`px-3 py-1 rounded-full ${item.isActive ? "bg-green-500/20" : "bg-white/5"}`}
                    >
                      <Text
                        className={`text-[10px] font-black ${item.isActive ? "text-green-400" : "text-white/20"}`}
                      >
                        {item.isActive ? "ĐANG HOẠT ĐỘNG" : "ĐÃ TẠM DỪNG"}
                      </Text>
                    </View>
                  </View>
                </View>
              </GlassCard>
            ))
          )}

          <View className="h-10" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

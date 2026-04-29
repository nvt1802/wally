import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useGoalStore } from "@/store/useGoalStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { Goal } from "@/types";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  Flag,
  Plus,
  TrendingUp,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export default function GoalsScreen() {
  const router = useRouter();
  const {
    goals,
    fetchGoals,
    addGoal,
    updateGoalAmount,
    deleteGoal,
    completeGoal,
  } = useGoalStore();
  const { appTheme } = useSettingsStore();
  const { showToast } = useToastStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [modalVisible, setModalVisible] = useState(false);
  const [depositModalVisible, setDepositModalVisible] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [depositAmount, setDepositAmount] = useState("");

  const [newGoal, setNewGoal] = useState({
    name: "",
    targetAmount: "",
    deadline: new Date().toISOString().split("T")[0],
    color: "#5B7FFF",
    icon: "Target",
  });

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const handleAddGoal = async () => {
    if (!newGoal.name || !newGoal.targetAmount) {
      showToast("Vui lòng nhập đầy đủ thông tin", "error");
      return;
    }
    try {
      await addGoal({
        name: newGoal.name,
        targetAmount: parseFloat(newGoal.targetAmount),
        deadline: newGoal.deadline,
        color: newGoal.color,
        icon: newGoal.icon,
      });
      setModalVisible(false);
      setNewGoal({
        name: "",
        targetAmount: "",
        deadline: new Date().toISOString().split("T")[0],
        color: "#5B7FFF",
        icon: "Target",
      });
      showToast("Đã thêm mục tiêu mới");
    } catch (error) {
      console.error(error);
      showToast("Lỗi khi thêm mục tiêu", "error");
    }
  };

  const handleDeposit = async () => {
    if (!selectedGoal || !depositAmount) return;
    try {
      await updateGoalAmount(selectedGoal.id, parseFloat(depositAmount));
      setDepositModalVisible(false);
      setDepositAmount("");
      showToast("Đã nạp tiền vào mục tiêu");

      // Check if goal is completed
      const updatedGoal = useGoalStore
        .getState()
        .goals.find((g) => g.id === selectedGoal.id);
      if (
        updatedGoal &&
        updatedGoal.currentAmount >= updatedGoal.targetAmount &&
        updatedGoal.status !== "completed"
      ) {
        await completeGoal(selectedGoal.id);
        showToast("Chúc mừng! Bạn đã hoàn thành mục tiêu 🎊", "success");
      }
    } catch (error) {
      console.error(error);
      showToast("Lỗi khi cập nhật mục tiêu", "error");
    }
  };

  const colors = [
    "#5B7FFF",
    "#4ADE80",
    "#F87171",
    "#EAB308",
    "#A855F7",
    "#F472B6",
  ];

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="flex-1 px-5 pt-[60px]">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity
            onPress={() => router.back()}
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
          >
            <ArrowLeft size={20} color={iconColor} />
          </TouchableOpacity>
          <Text className={`${textColor} text-xl font-black`}>
            Mục tiêu tiết kiệm
          </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setModalVisible(true);
            }}
            className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center"
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {goals.length === 0 ? (
            <View className="items-center justify-center py-20">
              <View className="w-20 h-20 rounded-full bg-blue-500/10 items-center justify-center mb-4">
                <Flag size={40} color="#5B7FFF" opacity={0.5} />
              </View>
              <Text className={`${textColor} text-lg font-bold mb-2`}>
                Chưa có mục tiêu nào
              </Text>
              <Text className={`${subTextColor} text-center px-10`}>
                Hãy tạo mục tiêu đầu tiên để có thêm động lực tiết kiệm nhé!
              </Text>
              <Button
                title="Tạo mục tiêu ngay"
                onPress={() => setModalVisible(true)}
                className="mt-6 px-8"
              />
            </View>
          ) : (
            goals.map((goal, index) => {
              const progress = Math.min(
                1,
                goal.currentAmount / goal.targetAmount,
              );
              return (
                <Animated.View
                  key={goal.id}
                  entering={FadeInDown.delay(index * 100)}
                >
                  <GlassCard
                    className="mb-4 p-0 overflow-hidden"
                    borderRadius={24}
                  >
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => {
                        setSelectedGoal(goal);
                        setDepositModalVisible(true);
                      }}
                      className="p-4"
                    >
                      <View className="flex-row items-center mb-4">
                        <View
                          className="w-12 h-12 rounded-2xl items-center justify-center mr-4"
                          style={{ backgroundColor: goal.color + "20" }}
                        >
                          {getIcon(goal.icon || "Target", 24, goal.color)}
                        </View>
                        <View className="flex-1">
                          <Text className={`${textColor} text-lg font-bold`}>
                            {goal.name}
                          </Text>
                          <Text className={`${subTextColor} text-xs`}>
                            {goal.status === "completed"
                              ? "Đã hoàn thành"
                              : `Còn ${formatCurrency(Math.max(0, goal.targetAmount - goal.currentAmount))}`}
                          </Text>
                        </View>
                        {goal.status === "completed" && (
                          <CheckCircle2 size={24} color="#4ADE80" />
                        )}
                      </View>

                      {/* Progress Bar */}
                      <View className="mb-2">
                        <View className="flex-row justify-between items-end mb-1">
                          <Text className={`${textColor} text-base font-black`}>
                            {formatCurrency(goal.currentAmount)}
                          </Text>
                          <Text
                            className={`${subTextColor} text-[10px] font-black`}
                          >
                            {(progress * 100).toFixed(0)}%
                          </Text>
                        </View>
                        <View
                          className={`h-2 w-full rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} overflow-hidden`}
                        >
                          <View
                            className="h-full rounded-full"
                            style={{
                              width: `${progress * 100}%`,
                              backgroundColor: goal.color,
                            }}
                          />
                        </View>
                        <Text
                          className={`${subTextColor} text-[9px] mt-1 text-right font-bold uppercase tracking-widest`}
                        >
                          Mục tiêu: {formatCurrency(goal.targetAmount)}
                        </Text>
                      </View>
                    </TouchableOpacity>

                    <View className="flex-row border-t border-white/5">
                      <TouchableOpacity
                        className="flex-1 py-3 items-center"
                        onPress={() => {
                          setSelectedGoal(goal);
                          setDepositModalVisible(true);
                        }}
                      >
                        <Text className="text-blue-400 text-xs font-bold uppercase tracking-widest">
                          Nạp thêm
                        </Text>
                      </TouchableOpacity>
                      <View className="w-[1px] bg-white/5" />
                      <TouchableOpacity
                        className="flex-1 py-3 items-center"
                        onPress={() => {
                          Haptics.impactAsync(
                            Haptics.ImpactFeedbackStyle.Medium,
                          );
                          deleteGoal(goal.id);
                        }}
                      >
                        <Text className="text-red-400/50 text-xs font-bold uppercase tracking-widest">
                          Xóa
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </GlassCard>
                </Animated.View>
              );
            })
          )}
        </ScrollView>
      </View>

      {/* Add Goal Modal */}
      <BottomSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Mục tiêu mới"
      >
        <View className="p-4">
          <View className="mb-6">
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}
            >
              Tên mục tiêu
            </Text>
            <TextInput
              className={`${textColor} text-lg font-bold py-3 border-b border-black/10`}
              placeholder="VD: Mua iPhone 16 Pro Max, Du lịch Nhật Bản..."
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              value={newGoal.name}
              onChangeText={(text) => setNewGoal({ ...newGoal, name: text })}
            />
          </View>

          <View className="mb-6">
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}
            >
              Số tiền cần tiết kiệm
            </Text>
            <TextInput
              className={`${textColor} text-2xl font-black py-3 border-b border-black/10`}
              placeholder="0 ₫"
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              keyboardType="numeric"
              value={newGoal.targetAmount}
              onChangeText={(text) =>
                setNewGoal({
                  ...newGoal,
                  targetAmount: text.replace(/[^0-9]/g, ""),
                })
              }
            />
          </View>

          <View className="mb-8">
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-3`}
            >
              Màu sắc đại diện
            </Text>
            <View className="flex-row gap-3">
              {colors.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setNewGoal({ ...newGoal, color: c })}
                  className={`w-10 h-10 rounded-full items-center justify-center ${newGoal.color === c ? "border-2 border-white" : ""}`}
                  style={{ backgroundColor: c }}
                >
                  {newGoal.color === c && (
                    <TrendingUp size={16} color="white" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button
            title="Tạo mục tiêu"
            onPress={handleAddGoal}
            className="mb-10"
          />
        </View>
      </BottomSheet>

      {/* Deposit Modal */}
      <BottomSheet
        visible={depositModalVisible}
        onClose={() => setDepositModalVisible(false)}
        title={`Nạp tiền: ${selectedGoal?.name}`}
      >
        <View className="p-4">
          <View className="items-center mb-8">
            <Text className={`${subTextColor} text-sm mb-2`}>
              Số tiền nạp vào
            </Text>
            <TextInput
              autoFocus
              className={`${textColor} text-4xl font-black text-center`}
              placeholder="0 ₫"
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              keyboardType="numeric"
              value={depositAmount}
              onChangeText={(text) =>
                setDepositAmount(text.replace(/[^0-9]/g, ""))
              }
            />
          </View>

          <View className="flex-row gap-3 mb-8">
            {[100000, 500000, 1000000].map((amt) => (
              <TouchableOpacity
                key={amt}
                onPress={() => setDepositAmount(amt.toString())}
                className={`flex-1 py-3 rounded-xl border ${isLight ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10"} items-center`}
              >
                <Text className={`${textColor} font-bold`}>{amt / 1000}k</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title="Xác nhận nạp"
            onPress={handleDeposit}
            className="mb-10"
          />
        </View>
      </BottomSheet>
    </ImageBackground>
  );
}

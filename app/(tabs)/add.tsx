import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { 
  Calendar as CalendarIcon, 
  ChevronDown, 
  ChevronRight,
  Plus,
  Wallet,
  Tag,
  StickyNote
} from "lucide-react-native";
import React, { useEffect, useState, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { 
  FadeInDown, 
  FadeInRight, 
  Layout, 
  SlideInDown,
  useAnimatedStyle,
  withSpring,
  withTiming
} from "react-native-reanimated";
import * as z from "zod";

const schema = z.object({
  type: z.enum(["income", "expense", "transfer"]),
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Số tiền phải lớn hơn 0",
  }),
  accountId: z.string().min(1, "Vui lòng chọn tài khoản"),
  toAccountId: z.string().optional(),
  categoryId: z.string().optional(),
  note: z.string().optional(),
  date: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

export default function AddTransactionScreen() {
  const { addTransaction } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { accounts, fetchAccounts } = useAccountStore();
  const { appTheme, fetchSettings } = useSettingsStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [transactionType, setTransactionType] = useState<
    "expense" | "income" | "transfer"
  >("expense");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchCategories();
    fetchAccounts();
    fetchSettings();
  }, []);

  const filteredCategories = categories.filter(
    (c) =>
      c.type === (transactionType === "transfer" ? "expense" : transactionType),
  );

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "expense",
      amount: "",
      accountId: "",
      categoryId: "",
      note: "",
      date: new Date().toISOString(),
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      if (data.type !== "transfer" && !data.categoryId) {
        Alert.alert("Lỗi", "Vui lòng chọn danh mục");
        return;
      }
      
      if (data.type === "transfer" && !data.toAccountId) {
        Alert.alert("Lỗi", "Vui lòng chọn tài khoản nhận");
        return;
      }

      await addTransaction({
        type: data.type,
        amount: Number(data.amount),
        accountId: data.accountId,
        toAccountId: data.toAccountId,
        categoryId: data.categoryId,
        note: data.note || "",
        date: data.date,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Thành công", "Đã thêm giao dịch mới");
      reset();
      router.push("/(tabs)");
    } catch (error) {
      Alert.alert("Lỗi", "Không thể thêm giao dịch. Vui lòng thử lại.");
    }
  };

  const currentAccountId = watch("accountId");
  const amount = watch("amount");

  const getTypeColor = (type: string) => {
    switch (type) {
      case "expense": return "#EF4444";
      case "income": return "#10B981";
      case "transfer": return "#3B82F6";
      default: return "#3B82F6";
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          className="flex-1"
          contentContainerStyle={{
            paddingBottom: 100,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Section - More compact */}
          <View className="pt-12 pb-4 px-6">
            <Text className={`${textColor} text-2xl font-black mb-0.5`}>Ghi chép</Text>
            <Text className={`${subTextColor} text-xs`}>Thêm giao dịch mới nhanh chóng</Text>
          </View>

          {/* Amount Section - More compact */}
          <Animated.View 
            entering={FadeInDown.delay(100).springify()}
            className="px-6 mb-4"
          >
            <GlassCard intensity={isLight ? 90 : 30} className="p-5 items-center border-0 shadow-xl shadow-black/10">
              <Text className={`${subTextColor} text-[9px] font-black uppercase tracking-widest mb-1`}>
                Số tiền ({transactionType === 'expense' ? 'Chi' : transactionType === 'income' ? 'Thu' : 'Chuyển'})
              </Text>
              <Controller
                control={control}
                name="amount"
                render={({ field: { onChange, value } }) => {
                  const displayValue = value
                    ? value
                        .replace(/\D/g, "")
                        .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    : "";
                  return (
                    <View className="flex-row items-center justify-center">
                      <Text 
                        style={{ color: getTypeColor(transactionType) }} 
                        className="text-3xl font-black mr-2"
                      >
                        {transactionType === 'expense' ? '-' : transactionType === 'income' ? '+' : ''}
                      </Text>
                      <TextInput
                        className={`${textColor} text-4xl font-black text-center min-w-[120px]`}
                        placeholder="0"
                        placeholderTextColor={isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)"}
                        keyboardType="numeric"
                        value={displayValue}
                        onChangeText={(text) => onChange(text.replace(/\D/g, ""))}
                        autoFocus
                      />
                      <Text className={`${subTextColor} text-sm font-bold ml-1.5 mt-2`}>VND</Text>
                    </View>
                  );
                }}
              />
              {errors.amount && (
                <Text className="text-red-400 text-[10px] mt-1 font-bold">{errors.amount.message}</Text>
              )}
            </GlassCard>
          </Animated.View>

          {/* Type Switcher - More compact */}
          <Animated.View 
            entering={FadeInDown.delay(200).springify()}
            className="px-6 mb-4"
          >
            <View className={`flex-row ${isLight ? "bg-black/5" : "bg-white/5"} p-1 rounded-3xl`}>
              {(["expense", "income", "transfer"] as const).map((type) => {
                const isActive = transactionType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.7}
                    className={`flex-1 py-2.5 rounded-2xl items-center flex-row justify-center gap-1.5 ${isActive ? "bg-white shadow-sm" : ""}`}
                    style={isActive ? { backgroundColor: isLight ? 'white' : 'rgba(255,255,255,0.1)' } : {}}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setTransactionType(type);
                      setValue("type", type);
                    }}
                  >
                    <View 
                      className="w-1.5 h-1.5 rounded-full" 
                      style={{ backgroundColor: getTypeColor(type) }} 
                    />
                    <Text
                      className={`text-[10px] font-black ${isActive ? textColor : subTextColor} uppercase tracking-tighter`}
                    >
                      {type === "expense" ? "Chi" : type === "income" ? "Thu" : "Chuyển"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* Main Form Content - Compact spacing */}
          <Animated.View 
            entering={FadeInDown.delay(300).springify()}
            className="px-6"
          >
            <GlassCard intensity={isLight ? 80 : 20} className="p-5">
              
              {/* Account Selection */}
              <View className="mb-5">
                <View className="flex-row items-center gap-2 mb-3">
                  <Wallet size={14} color={iconColor} />
                  <Text className={`${textColor} text-xs font-black`}>
                    {transactionType === "transfer" ? "Từ tài khoản" : "Tài khoản nguồn"}
                  </Text>
                </View>
                <Controller
                  control={control}
                  name="accountId"
                  render={({ field: { onChange, value } }) => {
                    const consumerAccounts = accounts.filter(
                      (acc) => !["savings", "investment", "asset"].includes(acc.type)
                    );

                    if (consumerAccounts.length === 0) {
                      return (
                        <TouchableOpacity
                          onPress={() => router.push("/accounts" as any)}
                          className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl items-center"
                        >
                          <Text className="text-red-400 text-[11px] font-bold text-center">Chưa có tài khoản thanh toán</Text>
                          <Text className={`${subTextColor} text-[9px] mt-1 uppercase font-black`}>Nhấn để thêm</Text>
                        </TouchableOpacity>
                      );
                    }

                    return (
                      <View className="flex-row flex-wrap gap-2">
                        {consumerAccounts.map((acc) => {
                          const isSelected = value === acc.id;
                          return (
                            <TouchableOpacity
                              key={acc.id}
                              onPress={() => {
                                Haptics.selectionAsync();
                                onChange(acc.id);
                              }}
                              className={`px-3 py-2 rounded-xl border ${isSelected ? "border-blue-500 bg-blue-500/10" : isLight ? "border-black/5 bg-black/5" : "border-white/10 bg-white/5"}`}
                            >
                              <View className="flex-row items-center gap-1.5">
                                {getIcon(acc.icon, 14, isSelected ? "#3B82F6" : acc.color)}
                                <Text className={`text-[11px] font-bold ${isSelected ? "text-blue-500" : textColor}`}>
                                  {acc.name}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    );
                  }}
                />
              </View>

              {/* Destination Account (Only for Transfer) */}
              {transactionType === "transfer" && (
                <Animated.View entering={FadeInRight} className="mb-5">
                  <View className="flex-row items-center gap-2 mb-3">
                    <ChevronRight size={14} color={iconColor} />
                    <Text className={`${textColor} text-xs font-black`}>Đến tài khoản</Text>
                  </View>
                  <Controller
                    control={control}
                    name="toAccountId"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row flex-wrap gap-2">
                        {accounts
                          .filter((a) => a.id !== currentAccountId && !["savings", "investment", "asset"].includes(a.type))
                          .map((acc) => {
                            const isSelected = value === acc.id;
                            return (
                              <TouchableOpacity
                                key={acc.id}
                                onPress={() => {
                                  Haptics.selectionAsync();
                                  onChange(acc.id);
                                }}
                                className={`px-3 py-2 rounded-xl border ${isSelected ? "border-blue-500 bg-blue-500/10" : isLight ? "border-black/5 bg-black/5" : "border-white/10 bg-white/5"}`}
                              >
                                <View className="flex-row items-center gap-1.5">
                                  {getIcon(acc.icon, 14, isSelected ? "#3B82F6" : acc.color)}
                                  <Text className={`text-[11px] font-bold ${isSelected ? "text-blue-500" : textColor}`}>
                                    {acc.name}
                                  </Text>
                                </View>
                              </TouchableOpacity>
                            );
                          })}
                      </View>
                    )}
                  />
                </Animated.View>
              )}

              {/* Category Selection */}
              {transactionType !== "transfer" && (
                <View className="mb-5">
                  <View className="flex-row items-center gap-2 mb-3">
                    <Tag size={14} color={iconColor} />
                    <Text className={`${textColor} text-xs font-black`}>Phân loại</Text>
                  </View>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row flex-wrap gap-2">
                        {filteredCategories.map((cat) => {
                          const isSelected = value === cat.id;
                          return (
                            <TouchableOpacity
                              key={cat.id}
                              onPress={() => {
                                Haptics.selectionAsync();
                                onChange(cat.id);
                              }}
                              className={`p-2.5 rounded-2xl border items-center justify-center min-w-[65px] ${isSelected ? "border-blue-500 bg-blue-500/10" : isLight ? "border-black/5 bg-black/5" : "border-white/10 bg-white/5"}`}
                            >
                              <View 
                                className="w-9 h-9 rounded-full items-center justify-center mb-1"
                                style={{ backgroundColor: (cat.color || "#eee") + "15" }}
                              >
                                {getIcon(cat.icon || "HelpCircle", 18, isSelected ? "#3B82F6" : cat.color || iconColor)}
                              </View>
                              <Text 
                                numberOfLines={1}
                                className={`text-[8px] font-black uppercase text-center w-full ${isSelected ? "text-blue-500" : subTextColor}`}
                              >
                                {cat.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  />
                </View>
              )}

              {/* Date Selection */}
              <View className="mb-5">
                <View className="flex-row items-center gap-2 mb-3">
                  <CalendarIcon size={14} color={iconColor} />
                  <Text className={`${textColor} text-xs font-black`}>Thời gian</Text>
                </View>
                <Controller
                  control={control}
                  name="date"
                  render={({ field: { value } }) => (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      className={`flex-row items-center justify-between p-3.5 rounded-xl border ${isLight ? "border-black/5 bg-black/5" : "border-white/10 bg-white/5"}`}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        setShowDatePicker(true);
                      }}
                    >
                      <Text className={`${textColor} text-sm font-bold`}>
                        {format(new Date(value), "eeee, dd MMMM yyyy", { locale: require('date-fns/locale/vi').vi })}
                      </Text>
                      <ChevronDown size={16} color={subTextColor} />
                    </TouchableOpacity>
                  )}
                />
              </View>

              {/* Note Selection */}
              <View className="mb-6">
                <View className="flex-row items-center gap-2 mb-3">
                  <StickyNote size={14} color={iconColor} />
                  <Text className={`${textColor} text-xs font-black`}>Ghi chú</Text>
                </View>
                <Controller
                  control={control}
                  name="note"
                  render={({ field: { onChange, value } }) => (
                    <View className={`p-3 rounded-xl border ${isLight ? "border-black/5 bg-black/5" : "border-white/10 bg-white/5"}`}>
                      <TextInput
                        className={`${textColor} text-sm min-h-[60px]`}
                        placeholder="Thêm mô tả..."
                        placeholderTextColor={isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"}
                        value={value}
                        onChangeText={onChange}
                        multiline
                        textAlignVertical="top"
                      />
                    </View>
                  )}
                />
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleSubmit(onSubmit)}
                className="overflow-hidden rounded-2xl"
              >
                <View 
                  className="py-4 items-center justify-center flex-row gap-2"
                  style={{ backgroundColor: getTypeColor(transactionType) }}
                >
                  <Text className="text-white text-base font-black uppercase tracking-widest">
                    Lưu giao dịch
                  </Text>
                  <ChevronRight size={18} color="white" />
                </View>
              </TouchableOpacity>
            </GlassCard>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {showDatePicker && (
        <DateTimePicker
          value={new Date(watch("date"))}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, selectedDate) => {
            setShowDatePicker(Platform.OS === "ios");
            if (selectedDate) {
              setValue("date", selectedDate.toISOString());
            }
          }}
        />
      )}
    </ImageBackground>
  );
}


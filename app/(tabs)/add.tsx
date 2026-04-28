import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  ArrowRightLeft,
  Calendar as CalendarIcon,
  CreditCard,
  Plus,
  StickyNote,
  Tag,
  TrendingDown,
  TrendingUp,
} from "lucide-react-native";
import React, { useRef, useState } from "react";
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
  const { id } = useLocalSearchParams<{ id: string }>();
  const isEditing = !!id;

  const { addTransaction, updateTransaction, fetchTransactionById } =
    useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { fetchAccounts, accounts } = useAccountStore();
  const { fetchSettings, appTheme } = useSettingsStore();
  const { showToast } = useToastStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [transactionType, setTransactionType] = useState<
    "expense" | "income" | "transfer"
  >("expense");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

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

  useFocusEffect(
    React.useCallback(() => {
      fetchCategories();
      fetchAccounts();
      fetchSettings();

      if (isEditing) {
        fetchTransactionById(id!).then((transaction) => {
          if (transaction) {
            setTransactionType(transaction.type);
            reset({
              type: transaction.type,
              amount: transaction.amount.toString(),
              accountId: transaction.accountId,
              toAccountId: transaction.toAccountId || "",
              categoryId: transaction.categoryId || "",
              note: transaction.note || "",
              date: transaction.date,
            });
          }
        });
      } else {
        // Reset to default values when entering new transaction mode
        reset({
          type: "expense",
          amount: "",
          accountId: "",
          categoryId: "",
          note: "",
          date: new Date().toISOString(),
        });
        setTransactionType("expense");
      }
    }, [
      fetchCategories,
      fetchAccounts,
      fetchSettings,
      isEditing,
      id,
      reset,
      fetchTransactionById,
    ]),
  );

  const filteredCategories = categories.filter(
    (c) =>
      c.type === (transactionType === "transfer" ? "expense" : transactionType),
  );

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

      if (isEditing) {
        await updateTransaction(id!, {
          type: data.type,
          amount: Number(data.amount),
          accountId: data.accountId,
          toAccountId: data.toAccountId,
          categoryId: data.categoryId,
          note: data.note || "",
          date: data.date,
        });
        showToast("Đã cập nhật giao dịch thành công");
      } else {
        await addTransaction({
          type: data.type,
          amount: Number(data.amount),
          accountId: data.accountId,
          toAccountId: data.toAccountId,
          categoryId: data.categoryId,
          note: data.note || "",
          date: data.date,
        });
        showToast("Đã thêm giao dịch mới");
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      reset();
      if (isEditing) {
        router.setParams({ id: undefined });
      }
      router.replace("/transactions");
    } catch (error) {
      console.error(error);
      Alert.alert("Lỗi", "Không thể thêm giao dịch. Vui lòng thử lại.");
    }
  };

  const currentAccountId = watch("accountId");

  const getTypeColor = (type: string) => {
    switch (type) {
      case "expense":
        return "#EF4444";
      case "income":
        return "#10B981";
      case "transfer":
        return "#3B82F6";
      default:
        return "#3B82F6";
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
            paddingBottom: 160,
            paddingTop: Platform.OS === "ios" ? 70 : 50,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="px-6 mb-5 flex-row justify-between items-end">
            <View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {isEditing ? "Chỉnh sửa" : "Ghi chép"}
              </Text>
              <View className="flex-row items-center gap-2 mt-0.5">
                <View
                  className={`w-1 h-1 rounded-full ${isEditing ? "bg-orange-500" : "bg-blue-500"}`}
                />
                <Text
                  className={`${subTextColor} text-[9px] font-black uppercase tracking-[1.5px]`}
                >
                  {isEditing ? "Update Transaction" : "New Transaction"}
                </Text>
              </View>
            </View>
          </View>

          {/* Type Switcher - Optimized */}
          <View className="px-6 mb-5">
            <View
              className={`flex-row p-1 rounded-[22px] ${isLight ? "bg-black/5" : "bg-white/5"}`}
              style={{
                borderWidth: 1,
                borderColor: isLight
                  ? "rgba(0,0,0,0.02)"
                  : "rgba(255,255,255,0.05)",
              }}
            >
              {(["expense", "income", "transfer"] as const).map((type) => {
                const isActive = transactionType === type;
                let Icon = TrendingDown;
                if (type === "income") Icon = TrendingUp;
                if (type === "transfer") Icon = ArrowRightLeft;

                return (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.8}
                    style={{
                      flex: 1,
                      flexDirection: "row",
                      gap: 4,
                      paddingVertical: 10,
                      borderRadius: 18,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: isActive
                        ? isLight
                          ? "white"
                          : "rgba(255,255,255,0.15)"
                        : "transparent",
                    }}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setTransactionType(type);
                      setValue("type", type);
                    }}
                  >
                    <Icon
                      size={12}
                      color={
                        isActive
                          ? getTypeColor(type)
                          : isLight
                            ? "rgba(0,0,0,0.3)"
                            : "rgba(255,255,255,0.3)"
                      }
                    />
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "900",
                        color: isActive
                          ? isLight
                            ? "#0F172A"
                            : "#FFFFFF"
                          : isLight
                            ? "rgba(15,23,42,0.4)"
                            : "rgba(255,255,255,0.4)",
                        textTransform: "uppercase",
                        letterSpacing: 1,
                      }}
                    >
                      {type === "expense"
                        ? "Chi tiêu"
                        : type === "income"
                          ? "Thu nhập"
                          : "Chuyển tiền"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Amount Section - Refined Glass Row */}
          <View className="px-6 mb-4">
            <GlassCard
              intensity={isLight ? 98 : 40}
              borderRadius={20}
              className="px-5 py-2.5 border-0 shadow-sm"
            >
              <View className="flex-row items-center justify-between">
                <Text
                  className={`${subTextColor} text-[9px] font-black uppercase tracking-[1.5px]`}
                >
                  Số tiền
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
                      <View className="flex-row items-center">
                        <TextInput
                          className={`${textColor} text-2xl font-black text-right mr-2`}
                          placeholder="0"
                          placeholderTextColor={
                            isLight
                              ? "rgba(0,0,0,0.1)"
                              : "rgba(255,255,255,0.1)"
                          }
                          keyboardType="numeric"
                          value={displayValue}
                          onChangeText={(text) =>
                            onChange(text.replace(/\D/g, ""))
                          }
                          autoFocus
                          selectionColor={getTypeColor(transactionType)}
                          style={{ minWidth: 100 }}
                        />
                        <Text className="text-blue-500 text-[10px] font-black">
                          VND
                        </Text>
                      </View>
                    );
                  }}
                />
              </View>
              {errors.amount && (
                <Text className="text-red-500 text-[7px] font-bold uppercase mt-1 text-right">
                  {errors.amount.message}
                </Text>
              )}
            </GlassCard>
          </View>

          {/* Main Form Fields - Ultra Optimized */}
          <View className="px-6">
            <GlassCard
              intensity={isLight ? 85 : 25}
              borderRadius={24}
              className="p-4"
            >
              {/* Account Selection */}
              <View className="mb-5">
                <View className="flex-row items-center gap-2 mb-2.5">
                  <CreditCard size={12} color="#3B82F6" />
                  <Text
                    className={`${textColor} text-[10px] font-black uppercase tracking-wider`}
                  >
                    {transactionType === "transfer" ? "Nguồn" : "Tài khoản"}
                  </Text>
                </View>

                <Controller
                  control={control}
                  name="accountId"
                  render={({ field: { onChange, value } }) => {
                    const consumerAccounts = accounts.filter(
                      (acc) =>
                        !["savings", "investment", "asset"].includes(acc.type),
                    );

                    return (
                      <View className="flex-row flex-wrap gap-1.5">
                        {consumerAccounts.map((acc) => {
                          const isSelected = value === acc.id;
                          return (
                            <TouchableOpacity
                              key={acc.id}
                              onPress={() => {
                                Haptics.selectionAsync();
                                onChange(acc.id);
                              }}
                              className={`px-3 py-1.5 rounded-lg border ${isSelected ? "border-blue-500 bg-blue-500/10" : "border-transparent bg-slate-100/20"}`}
                              style={
                                !isSelected
                                  ? {
                                      backgroundColor: isLight
                                        ? "rgba(0,0,0,0.02)"
                                        : "rgba(255,255,255,0.03)",
                                    }
                                  : {}
                              }
                            >
                              <View className="flex-row items-center gap-1.5">
                                {getIcon(
                                  acc.icon,
                                  11,
                                  isSelected ? "#3B82F6" : acc.color,
                                )}
                                <Text
                                  className={`text-[10px] font-black ${isSelected ? "text-blue-600" : textColor}`}
                                >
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

              {/* Destination for Transfer */}
              {transactionType === "transfer" && (
                <View className="mb-5">
                  <View className="flex-row items-center gap-2 mb-2.5">
                    <ArrowRightLeft size={12} color="#F97316" />
                    <Text
                      className={`${textColor} text-[10px] font-black uppercase tracking-wider`}
                    >
                      Đến
                    </Text>
                  </View>
                  <Controller
                    control={control}
                    name="toAccountId"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row flex-wrap gap-1.5">
                        {accounts
                          .filter(
                            (a) =>
                              a.id !== currentAccountId &&
                              !["savings", "investment", "asset"].includes(
                                a.type,
                              ),
                          )
                          .map((acc) => {
                            const isSelected = value === acc.id;
                            return (
                              <TouchableOpacity
                                key={acc.id}
                                onPress={() => {
                                  Haptics.selectionAsync();
                                  onChange(acc.id);
                                }}
                                className={`px-3 py-1.5 rounded-lg border ${isSelected ? "border-orange-500 bg-orange-500/10" : "border-transparent bg-slate-100/20"}`}
                                style={
                                  !isSelected
                                    ? {
                                        backgroundColor: isLight
                                          ? "rgba(0,0,0,0.02)"
                                          : "rgba(255,255,255,0.03)",
                                      }
                                    : {}
                                }
                              >
                                <View className="flex-row items-center gap-1.5">
                                  {getIcon(
                                    acc.icon,
                                    11,
                                    isSelected ? "#F97316" : acc.color,
                                  )}
                                  <Text
                                    className={`text-[10px] font-black ${isSelected ? "text-orange-600" : textColor}`}
                                  >
                                    {acc.name}
                                  </Text>
                                </View>
                              </TouchableOpacity>
                            );
                          })}
                      </View>
                    )}
                  />
                </View>
              )}

              {/* Category Selection - Nano Grid */}
              {transactionType !== "transfer" && (
                <View className="mb-5">
                  <View className="flex-row items-center gap-2 mb-3">
                    <Tag size={12} color="#A855F7" />
                    <Text
                      className={`${textColor} text-[10px] font-black uppercase tracking-wider`}
                    >
                      Danh mục
                    </Text>
                  </View>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row flex-wrap justify-start">
                        {filteredCategories.map((cat) => {
                          const isSelected = value === cat.id;
                          return (
                            <TouchableOpacity
                              key={cat.id}
                              onPress={() => {
                                Haptics.selectionAsync();
                                onChange(cat.id);
                              }}
                              className="items-center mb-3"
                              style={{ width: "20%" }}
                            >
                              <View
                                className={`w-9 h-9 rounded-xl items-center justify-center mb-1 border ${isSelected ? "border-purple-500 bg-purple-500/10" : "border-transparent"}`}
                                style={
                                  !isSelected
                                    ? {
                                        backgroundColor: isLight
                                          ? "rgba(0,0,0,0.03)"
                                          : "rgba(255,255,255,0.04)",
                                      }
                                    : {}
                                }
                              >
                                {getIcon(
                                  cat.icon || "HelpCircle",
                                  16,
                                  isSelected
                                    ? "#A855F7"
                                    : cat.color || iconColor,
                                )}
                              </View>
                              <Text
                                numberOfLines={1}
                                className={`text-[7px] font-black uppercase text-center w-full px-0.5 ${isSelected ? "text-purple-600" : subTextColor}`}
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

              {/* Advanced Options Group - Stacked Layout */}
              <View
                className={`p-4 rounded-[24px] ${isLight ? "bg-black/5" : "bg-white/5"} mb-6`}
              >
                <View className="gap-4">
                  {/* Date */}
                  <View>
                    <View className="flex-row items-center gap-1.5 mb-2">
                      <CalendarIcon size={10} color="#3B82F6" />
                      <Text
                        className={`${textColor} text-[8px] font-black uppercase tracking-wider`}
                      >
                        Ngày
                      </Text>
                    </View>
                    <Controller
                      control={control}
                      name="date"
                      render={({ field: { value } }) => (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          className={`py-2.5 px-3 rounded-xl border ${isLight ? "border-black/5 bg-white" : "border-white/10 bg-black/20"}`}
                          onPress={() => setShowDatePicker(true)}
                        >
                          <Text
                            className={`${textColor} text-[11px] font-black`}
                          >
                            {format(new Date(value), "dd/MM/yyyy", {
                              locale: vi,
                            })}
                          </Text>
                        </TouchableOpacity>
                      )}
                    />
                  </View>

                  {/* Note */}
                  <View>
                    <View className="flex-row items-center gap-1.5 mb-2">
                      <StickyNote size={10} color="#10B981" />
                      <Text
                        className={`${textColor} text-[8px] font-black uppercase tracking-wider`}
                      >
                        Ghi chú
                      </Text>
                    </View>
                    <Controller
                      control={control}
                      name="note"
                      render={({ field: { onChange, value } }) => (
                        <View
                          className={`px-3 rounded-xl border ${isLight ? "border-black/5 bg-white" : "border-white/10 bg-black/20"}`}
                        >
                          <TextInput
                            className={`${textColor} text-[11px] font-bold h-10`}
                            placeholder="Mô tả chi tiết..."
                            placeholderTextColor={
                              isLight
                                ? "rgba(0,0,0,0.3)"
                                : "rgba(255,255,255,0.3)"
                            }
                            value={value}
                            onChangeText={onChange}
                            multiline={false}
                            textAlignVertical="center"
                          />
                        </View>
                      )}
                    />
                  </View>
                </View>
              </View>

              {/* Submit Button - Slimmed */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleSubmit(onSubmit)}
                className="shadow-xl shadow-blue-500/30"
              >
                <View
                  className="py-4 rounded-[22px] items-center justify-center flex-row gap-2"
                  style={{ backgroundColor: getTypeColor(transactionType) }}
                >
                  <Text className="text-white text-base font-black uppercase tracking-[2px]">
                    {isEditing ? "Cập nhật giao dịch" : "Lưu giao dịch"}
                  </Text>
                  <View className="w-6 h-6 rounded-full bg-white/20 items-center justify-center">
                    {isEditing ? (
                      <StickyNote size={14} color="white" strokeWidth={4} />
                    ) : (
                      <Plus size={14} color="white" strokeWidth={4} />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </GlassCard>
          </View>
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

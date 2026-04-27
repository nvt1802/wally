import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { Transaction } from "@/types";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  ArrowLeftRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ImageBackground,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";

const transactionSchema = z.object({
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

type TransactionFormData = z.infer<typeof transactionSchema>;

export default function TransactionsScreen() {
  const {
    transactions,
    fetchTransactions,
    addTransaction,
    deleteTransaction,
    isLoading,
  } = useTransactionStore();
  const { categories, fetchCategories, getCategoryById } = useCategoryStore();
  const { accounts, fetchAccounts, getAccountById } = useAccountStore();
  const { showToast } = useToastStore();
  const { appTheme, fetchSettings } = useSettingsStore();
  const router = useRouter();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [transactionType, setTransactionType] = useState<
    "expense" | "income" | "transfer"
  >("expense");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(
    null,
  );
  const modalScrollViewRef = React.useRef<ScrollView>(null);

  const monthString = format(currentDate, "yyyy-MM");
  const monthDisplay = format(currentDate, "MM/yyyy");

  const loadData = useCallback(() => {
    fetchTransactions(monthString);
    fetchAccounts();
    fetchCategories();
  }, [fetchTransactions, monthString, fetchAccounts, fetchCategories]);

  useEffect(() => {
    loadData();
    fetchSettings();
  }, [loadData, fetchSettings]);

  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense };
  }, [transactions]);

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  const handleDelete = (id: string) => {
    setTransactionToDelete(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!transactionToDelete) return;
    try {
      await deleteTransaction(transactionToDelete);
      showToast("Đã xóa giao dịch");
      setDeleteModalVisible(false);
      setTransactionToDelete(null);
    } catch (error) {
      console.error("Error deleting transaction:", error);
      showToast("Lỗi khi xóa giao dịch", "error");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  // Form handling
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      amount: "",
      accountId: "",
      categoryId: "",
      note: "",
      date: new Date().toISOString(),
    },
  });

  const currentAccountId = watch("accountId");
  const filteredCategories = categories.filter(
    (c) =>
      c.type === (transactionType === "transfer" ? "expense" : transactionType),
  );

  const onSubmit = async (data: TransactionFormData) => {
    try {
      if (data.type !== "transfer" && !data.categoryId) {
        showToast("Vui lòng chọn danh mục", "error");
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

      showToast("Đã thêm giao dịch mới");
      setModalVisible(false);
      reset();
      loadData();
    } catch (error) {
      console.error("Error adding transaction:", error);
      showToast("Lỗi khi thêm giao dịch", "error");
    }
  };

  const renderItem = ({
    item,
    index,
    isLast,
  }: {
    item: Transaction;
    index: number;
    isLast: boolean;
  }) => {
    const category = item.categoryId ? getCategoryById(item.categoryId) : null;
    const account = getAccountById(item.accountId);
    const toAccount = item.toAccountId
      ? getAccountById(item.toAccountId)
      : null;

    return (
      <TouchableOpacity
        key={item.id}
        onPress={() => {
          /* Edit logic if needed */
        }}
        activeOpacity={0.7}
        className={`flex-row items-center p-3 ${!isLast ? `border-b ${isLight ? "border-black/5" : "border-white/5"}` : ""}`}
      >
        <View
          className="w-10 h-10 rounded-xl items-center justify-center mr-3"
          style={{ backgroundColor: (category?.color || "#5B7FFF") + "15" }}
        >
          {item.type === "transfer" ? (
            <ArrowLeftRight size={20} color="#3498DB" />
          ) : (
            getIcon(
              category?.icon || "HelpCircle",
              20,
              category?.color || "#fff",
            )
          )}
        </View>

        <View className="flex-1">
          <Text
            className={`${textColor} text-[13px] font-bold mb-0.5`}
            numberOfLines={1}
          >
            {item.note ||
              (item.type === "transfer" ? "Chuyển tiền" : category?.name)}
          </Text>
          <Text className={`${subTextColor} text-[9px] font-medium`}>
            {item.type === "transfer"
              ? `${account?.name} → ${toAccount?.name}`
              : account?.name}{" "}
            • {format(new Date(item.date), "HH:mm")}
          </Text>
        </View>

        <View className="items-end mr-3">
          <Text
            className={`text-[14px] font-black ${item.type === "income" ? "text-green-400" : item.type === "expense" ? "text-red-400" : "text-blue-400"}`}
          >
            {item.type === "income" ? "+" : item.type === "expense" ? "-" : ""}
            {formatCurrency(item.amount).replace("₫", "")}
          </Text>
          <Text
            className={`${subTextColor} text-[8px] font-black uppercase tracking-wider`}
          >
            VND
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
            handleDelete(item.id);
          }}
          className="p-1"
        >
          <Trash2
            size={12}
            color={
              isLight ? "rgba(15, 23, 42, 0.15)" : "rgba(255,255,255,0.15)"
            }
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  // Grouping transactions by date for better organization
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    transactions.forEach((t) => {
      const dateKey = format(new Date(t.date), "yyyy-MM-dd");
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(t);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [transactions]);

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="flex-1 px-5 pt-[60px]">
        {/* Header Section */}
        <View className="flex-row justify-between items-center mb-8">
          <View>
            <Text className={`${textColor} text-3xl font-black tracking-tight`}>
              Ghi chép
            </Text>
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px]`}
            >
              Lịch sử giao dịch
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setModalVisible(true);
            }}
            className="w-11 h-11 rounded-full bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/50"
          >
            <Plus size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              changeMonth(-1);
            }}
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border ${isLight ? "border-black/10" : "border-white/10"}`}
          >
            <ChevronLeft size={20} color={iconColor} />
          </TouchableOpacity>

          <View className="items-center">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-1`}
            >
              Tháng đang xem
            </Text>
            <Text className={`${textColor} text-xl font-black`}>
              {monthDisplay}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              changeMonth(1);
            }}
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border ${isLight ? "border-black/10" : "border-white/10"}`}
          >
            <ChevronRight size={20} color={iconColor} />
          </TouchableOpacity>
        </View>

        <GlassCard className="mb-8" borderRadius={28}>
          <View className="flex-row p-4">
            <View className="flex-1 items-center border-r border-white/5">
              <Text className="text-green-400 text-[9px] font-black uppercase mb-1">
                Thu nhập
              </Text>
              <Text className={`${textColor} text-lg font-black`}>
                {formatCurrency(stats.income)}
              </Text>
            </View>
            <View className="flex-1 items-center">
              <Text className="text-red-400 text-[9px] font-black uppercase mb-1">
                Chi tiêu
              </Text>
              <Text className={`${textColor} text-lg font-black`}>
                {formatCurrency(stats.expense)}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* PERSISTENT QUICK ENTRY SECTION */}
        <View className="mb-6">
          <GlassCard className="p-4" borderRadius={28}>
            <View className="flex-row items-center gap-3 mb-4">
              <View className="flex-1">
                <Text
                  className={`${subTextColor} text-[9px] font-black uppercase tracking-widest mb-1 ml-1`}
                >
                  Số tiền nhanh (VND)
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
                    const handleTextChange = (text: string) => {
                      const numericValue = text.replace(/\D/g, "");
                      onChange(numericValue);
                    };

                    return (
                      <TextInput
                        className={`${textColor} text-2xl font-black p-0`}
                        placeholder="0"
                        placeholderTextColor={
                          isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                        }
                        keyboardType="numeric"
                        value={displayValue}
                        onChangeText={handleTextChange}
                      />
                    );
                  }}
                />
              </View>
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync();
                  handleSubmit(onSubmit)();
                }}
                className="w-12 h-12 rounded-2xl bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/50"
              >
                <Plus size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-2 mb-4">
              {(["expense", "income"] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  className={`flex-1 py-2 rounded-xl items-center border ${transactionType === type ? (type === "expense" ? "bg-red-500/20 border-red-500/50" : "bg-green-500/20 border-green-500/50") : isLight ? "bg-black/5 border-black/5" : "bg-white/5 border-white/5"}`}
                  onPress={() => {
                    setTransactionType(type);
                    setValue("type", type);
                  }}
                >
                  <Text
                    className={`text-[9px] font-black uppercase tracking-widest ${transactionType === type ? (type === "expense" ? "text-red-400" : "text-green-400") : isLight ? "text-slate-900/40" : "text-white/30"}`}
                  >
                    {type === "expense" ? "Chi tiêu" : "Thu nhập"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Select Account */}
            <View className="mb-4">
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-widest mb-2 ml-1`}
              >
                Tài khoản
              </Text>
              <Controller
                control={control}
                name="accountId"
                render={({ field: { onChange, value } }) => {
                  const consumerAccounts = accounts.filter(
                    (acc) =>
                      !["savings", "investment", "asset"].includes(acc.type),
                  );
                  return (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      className="-mx-1"
                    >
                      {consumerAccounts.map((acc) => (
                        <TouchableOpacity
                          key={acc.id}
                          className={`flex-row items-center px-3 py-1.5 rounded-lg border mr-2 ${value === acc.id ? "border-blue-400 bg-blue-400/10" : isLight ? "border-black/5 bg-black/5" : "border-white/5 bg-white/5"}`}
                          onPress={() => onChange(acc.id)}
                        >
                          <View
                            className="w-4 h-4 rounded-full items-center justify-center mr-1.5"
                            style={{ backgroundColor: acc.color + "20" }}
                          >
                            {getIcon(acc.icon, 10, acc.color)}
                          </View>
                          <Text
                            className={`text-[10px] font-bold ${value === acc.id ? "text-blue-400" : subTextColor}`}
                          >
                            {acc.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  );
                }}
              />
            </View>

            {/* Select Category */}
            <View>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-widest mb-2 ml-1`}
              >
                Danh mục
              </Text>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: { onChange, value } }) => {
                  // Important: Use transactionType local state for filtering
                  const filteredCategories = categories.filter(
                    (c) =>
                      c.type ===
                      (transactionType === "transfer"
                        ? "expense"
                        : transactionType),
                  );
                  return (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      className="-mx-1"
                    >
                      {filteredCategories.map((cat) => (
                        <TouchableOpacity
                          key={cat.id}
                          className={`flex-row items-center px-3 py-1.5 rounded-lg border mr-2 ${value === cat.id ? "border-blue-400 bg-blue-400/10" : isLight ? "border-black/5 bg-black/5" : "border-white/5 bg-white/5"}`}
                          onPress={() => onChange(cat.id)}
                        >
                          <View
                            className="w-5 h-5 rounded-full items-center justify-center mr-1.5"
                            style={{
                              backgroundColor: (cat.color || "#eee") + "10",
                            }}
                          >
                            {getIcon(
                              cat.icon || "HelpCircle",
                              12,
                              value === cat.id
                                ? "#3498DB"
                                : cat.color || "#fff",
                            )}
                          </View>
                          <Text
                            className={`text-[10px] font-bold ${value === cat.id ? "text-blue-400" : subTextColor}`}
                          >
                            {cat.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  );
                }}
              />
            </View>
          </GlassCard>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={loadData}
              tintColor={isLight ? "#0F172A" : "#fff"}
            />
          }
        >
          {groupedTransactions.length === 0 ? (
            <View className="items-center justify-center py-20">
              <Text
                className={`${subTextColor} text-sm font-black uppercase tracking-widest`}
              >
                Trống
              </Text>
            </View>
          ) : (
            groupedTransactions.map(([date, items]) => (
              <View key={date} className="mb-6">
                <View className="flex-row items-center gap-2 mb-2 ml-1">
                  <View
                    className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-slate-900/20" : "bg-white/20"}`}
                  />
                  <Text
                    className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px]`}
                  >
                    {format(new Date(date), "'Ngày' dd 'tháng' MM, yyyy")}
                  </Text>
                </View>
                <GlassCard intensity={25} borderRadius={24} className="p-1">
                  {items.map((item, index) =>
                    renderItem({
                      item,
                      index,
                      isLast: index === items.length - 1,
                    }),
                  )}
                </GlassCard>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <BottomSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Ghi chép mới"
      >
        <ScrollView
          ref={modalScrollViewRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            className={`flex-row ${isLight ? "bg-black/5" : "bg-white/5"} p-1 rounded-2xl mb-6`}
          >
            {(["expense", "income", "transfer"] as const).map((type) => (
              <TouchableOpacity
                key={type}
                className={`flex-1 py-3 rounded-xl items-center ${transactionType === type ? (type === "expense" ? "bg-red-500" : type === "income" ? "bg-green-500" : "bg-blue-500") : ""}`}
                onPress={() => {
                  setTransactionType(type);
                  setValue("type", type);
                }}
              >
                <Text
                  className={`text-[10px] font-black uppercase tracking-widest ${transactionType === type ? "text-white" : subTextColor}`}
                >
                  {type === "expense"
                    ? "Chi tiêu"
                    : type === "income"
                      ? "Thu nhập"
                      : "Chuyển"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View className="mb-6">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-2`}
            >
              Số tiền (VND)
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
                const handleTextChange = (text: string) => {
                  const numericValue = text.replace(/\D/g, "");
                  onChange(numericValue);
                };
                return (
                  <TextInput
                    className={`${textColor} text-3xl font-black py-2 border-b ${isLight ? "border-black/10" : "border-white/10"}`}
                    placeholder="0"
                    placeholderTextColor={
                      isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                    }
                    keyboardType="numeric"
                    autoFocus={true}
                    value={displayValue}
                    onChangeText={handleTextChange}
                  />
                );
              }}
            />
            {errors.amount && (
              <Text className="text-red-400 text-[10px] mt-1">
                {errors.amount.message}
              </Text>
            )}
          </View>

          <View className="mb-6">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-3`}
            >
              Tài khoản
            </Text>
            <Controller
              control={control}
              name="accountId"
              render={({ field: { onChange, value } }) => {
                const consumerAccounts = accounts.filter(
                  (acc) =>
                    !["savings", "investment", "asset"].includes(acc.type),
                );

                if (consumerAccounts.length === 0) {
                  return (
                    <TouchableOpacity
                      onPress={() => {
                        setModalVisible(false);
                        router.push("/accounts" as any);
                      }}
                      className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl items-center"
                    >
                      <Text className="text-red-400 text-xs font-bold text-center">
                        Bạn chưa có tài khoản tiêu dùng (Tiền mặt, Ngân hàng...)
                      </Text>
                      <Text
                        className={`${subTextColor} text-[10px] mt-1 uppercase font-black`}
                      >
                        Nhấn để tạo ngay
                      </Text>
                    </TouchableOpacity>
                  );
                }

                return (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="-mx-1"
                  >
                    {consumerAccounts.map((acc) => (
                      <TouchableOpacity
                        key={acc.id}
                        className={`flex-row items-center px-4 py-2 rounded-xl border mr-2 ${value === acc.id ? "border-blue-400 bg-blue-400/10" : isLight ? "border-black/5 bg-black/5" : "border-white/5 bg-white/5"}`}
                        onPress={() => onChange(acc.id)}
                      >
                        <View
                          className="w-5 h-5 rounded-full items-center justify-center mr-2"
                          style={{ backgroundColor: acc.color + "20" }}
                        >
                          {getIcon(acc.icon, 12, acc.color)}
                        </View>
                        <Text
                          className={`text-xs font-bold ${value === acc.id ? "text-blue-400" : textColor}`}
                        >
                          {acc.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                );
              }}
            />
          </View>

          {transactionType === "transfer" && (
            <View className="mb-6">
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-3`}
              >
                Đến tài khoản
              </Text>
              <Controller
                control={control}
                name="toAccountId"
                render={({ field: { onChange, value } }) => (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    className="-mx-1"
                  >
                    {accounts
                      .filter(
                        (a) =>
                          a.id !== currentAccountId &&
                          !["savings", "investment", "asset"].includes(a.type),
                      )
                      .map((acc) => (
                        <TouchableOpacity
                          key={acc.id}
                          className={`flex-row items-center px-4 py-2 rounded-xl border mr-2 ${value === acc.id ? "border-blue-400 bg-blue-400/10" : isLight ? "border-black/5 bg-black/5" : "border-white/5 bg-white/5"}`}
                          onPress={() => onChange(acc.id)}
                        >
                          <View
                            className="w-5 h-5 rounded-full items-center justify-center mr-2"
                            style={{ backgroundColor: acc.color + "20" }}
                          >
                            {getIcon(acc.icon, 12, acc.color)}
                          </View>
                          <Text
                            className={`text-xs font-bold ${value === acc.id ? "text-blue-400" : textColor}`}
                          >
                            {acc.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                  </ScrollView>
                )}
              />
            </View>
          )}

          {transactionType !== "transfer" && (
            <View className="mb-6">
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-3`}
              >
                Danh mục
              </Text>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row flex-wrap gap-2">
                    {filteredCategories.map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        className={`flex-row items-center px-3 py-2 rounded-xl border ${value === cat.id ? "border-blue-400 bg-blue-400/10" : isLight ? "border-black/5 bg-black/5" : "border-white/5 bg-white/5"}`}
                        onPress={() => onChange(cat.id)}
                      >
                        <View
                          className="w-6 h-6 rounded-full items-center justify-center mr-2"
                          style={{
                            backgroundColor: (cat.color || "#eee") + "20",
                          }}
                        >
                          {getIcon(
                            cat.icon || "HelpCircle",
                            14,
                            value === cat.id ? "#3498DB" : cat.color || "#fff",
                          )}
                        </View>
                        <Text
                          className={`text-xs ${value === cat.id ? "text-blue-400 font-bold" : textColor}`}
                        >
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>
          )}

          <View className="mb-6">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-2`}
            >
              Ngày & Ghi chú
            </Text>
            <View className="flex-row gap-4">
              <Controller
                control={control}
                name="date"
                render={({ field: { value } }) => (
                  <TouchableOpacity
                    className="flex-1 flex-row items-center justify-between py-3 border-b border-white/10"
                    onPress={() => setShowDatePicker(true)}
                  >
                    <View className="flex-row items-center gap-2">
                      <CalendarIcon
                        size={16}
                        color={
                          isLight
                            ? "rgba(15, 23, 42, 0.2)"
                            : "rgba(255,255,255,0.2)"
                        }
                      />
                      <Text className={`${textColor} text-sm`}>
                        {format(new Date(value), "dd/MM/yyyy")}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
              <Controller
                control={control}
                name="note"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className={`flex-[1.5] ${textColor} text-sm py-3 border-b ${isLight ? "border-black/10" : "border-white/10"}`}
                    placeholder="Ghi chú..."
                    placeholderTextColor={
                      isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                    }
                    value={value}
                    onChangeText={onChange}
                    onFocus={() => {
                      setTimeout(() => {
                        modalScrollViewRef.current?.scrollToEnd({
                          animated: true,
                        });
                      }, 300);
                    }}
                  />
                )}
              />
            </View>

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
          </View>

          <Button
            title="Lưu giao dịch"
            onPress={handleSubmit(onSubmit)}
            className="bg-blue-500 rounded-2xl py-4 mt-4"
          />
        </ScrollView>
      </BottomSheet>
      <Dialog
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={confirmDelete}
        title="Xóa giao dịch?"
        description="Bạn có chắc chắn muốn xóa giao dịch này không? Hành động này không thể hoàn tác."
        confirmLabel="Xác nhận xóa"
      />
    </ImageBackground>
  );
}

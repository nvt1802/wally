import { AccountSelector } from "@/components/transactions/AccountSelector";
import { AmountInput } from "@/components/transactions/AmountInput";
import { CategorySelector } from "@/components/transactions/CategorySelector";
import { SubmitButton } from "@/components/transactions/SubmitButton";
import { TransactionDetails } from "@/components/transactions/TransactionDetails";
import { TransactionHeader } from "@/components/transactions/TransactionHeader";
import { TypeSwitcher } from "@/components/transactions/TypeSwitcher";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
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
          <TransactionHeader
            isEditing={isEditing}
            textColor={textColor}
            subTextColor={subTextColor}
          />

          {/* Type Switcher - Optimized */}
          <TypeSwitcher
            transactionType={transactionType}
            onTypeChange={(type) => {
              setTransactionType(type);
              setValue("type", type);
            }}
            isLight={isLight}
          />

          {/* Amount Section - Refined Glass Row */}
          <AmountInput
            control={control}
            errors={errors}
            isLight={isLight}
            textColor={textColor}
            subTextColor={subTextColor}
            transactionType={transactionType}
          />

          {/* Main Form Fields - Ultra Optimized */}
          <View className="px-6">
            <GlassCard
              intensity={isLight ? 85 : 25}
              borderRadius={24}
              className="p-4"
            >
              <AccountSelector
                control={control}
                accounts={accounts}
                transactionType={transactionType}
                currentAccountId={currentAccountId}
                textColor={textColor}
                isLight={isLight}
              />

              <CategorySelector
                control={control}
                categories={categories}
                transactionType={transactionType}
                textColor={textColor}
                subTextColor={subTextColor}
                isLight={isLight}
                iconColor={iconColor}
              />

              <TransactionDetails
                control={control}
                isLight={isLight}
                textColor={textColor}
                onShowDatePicker={() => setShowDatePicker(true)}
              />

              <SubmitButton
                isEditing={isEditing}
                transactionType={transactionType}
                onPress={handleSubmit(onSubmit)}
              />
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

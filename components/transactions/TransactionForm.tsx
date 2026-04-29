import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert, Platform, Text, TouchableOpacity, View } from "react-native";
import * as z from "zod";

import { GlassCard } from "@/components/ui/GlassCard";
import { AccountSelector } from "./AccountSelector";
import { AmountInput } from "./AmountInput";
import { CategorySelector } from "./CategorySelector";
import { SubmitButton } from "./SubmitButton";
import { TransactionDetails } from "./TransactionDetails";
import { TypeSwitcher } from "./TypeSwitcher";

import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { isLightTheme } from "@/utils/theme";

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

interface TransactionFormProps {
  transactionId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  transactionId,
  onSuccess,
  onCancel,
}) => {
  const isEditing = !!transactionId;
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

  useEffect(() => {
    fetchCategories();
    fetchAccounts();
    fetchSettings();

    if (isEditing && transactionId) {
      fetchTransactionById(transactionId).then((transaction) => {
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
    }
  }, [
    transactionId,
    isEditing,
    fetchCategories,
    fetchAccounts,
    fetchSettings,
    fetchTransactionById,
    reset,
  ]);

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

      if (isEditing && transactionId) {
        await updateTransaction(transactionId, {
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
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      Alert.alert("Lỗi", "Không thể lưu giao dịch. Vui lòng thử lại.");
    }
  };

  const currentAccountId = watch("accountId");

  return (
    <View>
      <View className="py-4">
        <TypeSwitcher
          transactionType={transactionType}
          onTypeChange={(type) => {
            setTransactionType(type);
            setValue("type", type);
          }}
          isLight={isLight}
        />

        <AmountInput
          control={control}
          errors={errors}
          isLight={isLight}
          textColor={textColor}
          subTextColor={subTextColor}
          transactionType={transactionType}
        />

        <View className="px-6 mt-4">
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

            {onCancel && (
              <TouchableOpacity
                onPress={onCancel}
                className="mt-4 items-center py-3"
              >
                <Text className={`${subTextColor} font-bold`}>Hủy</Text>
              </TouchableOpacity>
            )}
          </GlassCard>
        </View>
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
  );
};

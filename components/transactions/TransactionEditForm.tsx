import { zodResolver } from "@hookform/resolvers/zod";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import { Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Alert, Platform, TouchableOpacity, View } from "react-native";
import * as z from "zod";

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

const getEditSchema = (t: any) =>
  z.object({
    type: z.enum(["income", "expense", "transfer"]),
    amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: t("transactions.error_amount_zero"),
    }),
    accountId: z.string().min(1, t("transactions.error_no_account")),
    toAccountId: z.string().optional(),
    categoryId: z.string().optional(),
    note: z.string().optional(),
    date: z.string().min(1),
  });

type FormData = z.infer<ReturnType<typeof getEditSchema>>;

interface TransactionEditFormProps {
  transactionId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  onDelete?: (id: string) => void;
}

export const TransactionEditForm: React.FC<TransactionEditFormProps> = ({
  transactionId,
  onSuccess,
  onCancel,
  onDelete,
}) => {
  const { t } = useTranslation();
  const { updateTransaction, fetchTransactionById } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { fetchAccounts, accounts } = useAccountStore();
  const { fetchSettings, appTheme } = useSettingsStore();
  const { showToast } = useToastStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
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
    resolver: zodResolver(getEditSchema(t)),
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

    if (transactionId) {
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
    fetchCategories,
    fetchAccounts,
    fetchSettings,
    fetchTransactionById,
    reset,
  ]);

  const onSubmit = async (data: FormData) => {
    try {
      if (data.type !== "transfer" && !data.categoryId) {
        Alert.alert(t("common.error"), t("transactions.error_no_category"));
        return;
      }

      if (data.type === "transfer" && !data.toAccountId) {
        Alert.alert(t("common.error"), t("transactions.error_no_to_account"));
        return;
      }

      await updateTransaction(transactionId, {
        type: data.type,
        amount: Number(data.amount),
        accountId: data.accountId,
        toAccountId: data.toAccountId,
        categoryId: data.categoryId,
        note: data.note || "",
        date: data.date,
      });

      showToast(t("transactions.success_update"));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      Alert.alert(t("common.error"), t("transactions.error_save_transaction"));
    }
  };

  const currentAccountId = watch("accountId");

  return (
    <View className="pb-4">
      {/* Header Section - Compact */}
      <View className="mb-2">
        <TypeSwitcher
          transactionType={transactionType}
          onTypeChange={(type) => {
            setTransactionType(type);
            setValue("type", type);
          }}
          isLight={isLight}
          noPadding={true}
        />

        <AmountInput
          control={control}
          errors={errors}
          isLight={isLight}
          textColor={textColor}
          subTextColor={subTextColor}
          transactionType={transactionType}
          noPadding={true}
        />
      </View>

      {/* Fields Section - Ultra Compact */}
      <View>
        <View className="space-y-4">
          <View>
            <AccountSelector
              control={control}
              accounts={accounts}
              transactionType={transactionType}
              currentAccountId={currentAccountId}
              textColor={textColor}
              isLight={isLight}
              errors={errors}
            />

            <View
              className={`h-[1px] w-full my-3 ${isLight ? "bg-black/5" : "bg-white/5"}`}
            />

            <CategorySelector
              control={control}
              categories={categories}
              transactionType={transactionType}
              textColor={textColor}
              subTextColor={subTextColor}
              isLight={isLight}
              iconColor={iconColor}
              errors={errors}
            />
          </View>

          <View
            className={`h-[1px] w-full ${isLight ? "bg-black/5" : "bg-white/5"}`}
          />

          <TransactionDetails
            control={control}
            isLight={isLight}
            textColor={textColor}
            onShowDatePicker={() => setShowDatePicker(true)}
            errors={errors}
          />

          {/* Action Buttons - Compact */}
          <View className="pt-2">
            <View className="flex-row gap-3">
              {onDelete && (
                <TouchableOpacity
                  onPress={() => onDelete(transactionId)}
                  activeOpacity={0.7}
                  className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/5 items-center justify-center"
                >
                  <Trash2 size={18} color="#EF4444" />
                </TouchableOpacity>
              )}

              <View className="flex-1">
                <SubmitButton
                  isEditing={true}
                  transactionType={transactionType}
                  onPress={handleSubmit(onSubmit)}
                />
              </View>
            </View>
          </View>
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

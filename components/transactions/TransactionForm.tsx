import { DatePicker } from "@/components/ui/DatePicker";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { LocationService } from "@/services/LocationService";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";

import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { OCRResult } from "@/services/OCRService";
import { MapPin } from "lucide-react-native";
import { AccountSelector } from "./AccountSelector";
import { AmountInput } from "./AmountInput";
import { CategorySelector } from "./CategorySelector";
import { OCRScanner } from "./OCRScanner";
import { SubmitButton } from "./SubmitButton";
import { TransactionDetails } from "./TransactionDetails";
import { TypeSwitcher } from "./TypeSwitcher";

import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useRecurringStore } from "@/store/useRecurringStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { SmartCategorization } from "@/utils/SmartCategorization";
import { isLightTheme } from "@/utils/theme";

const getTransactionSchema = (t: any) =>
  z
    .object({
      type: z.enum(["income", "expense", "transfer"]),
      amount: z
        .string()
        .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
          message: t("transactions.error_amount_zero"),
        }),
      accountId: z.string().min(1, t("transactions.error_no_account")),
      toAccountId: z.string().optional(),
      categoryId: z.string().optional(),
      note: z.string().optional(),
      date: z.string().min(1),
      isRecurring: z.boolean(),
      frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
      includeInReport: z.boolean(),
    })
    .superRefine((data, ctx) => {
      if (data.type === "transfer" && !data.toAccountId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("transactions.error_no_to_account"),
          path: ["toAccountId"],
        });
      }
      if (data.type !== "transfer" && !data.categoryId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("transactions.error_no_category"),
          path: ["categoryId"],
        });
      }
    });

type FormData = z.infer<ReturnType<typeof getTransactionSchema>>;

interface TransactionFormProps {
  transactionId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  ocrData?: OCRResult;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  transactionId,
  onSuccess,
  onCancel,
  ocrData,
}) => {
  const { t } = useTranslation();
  const isEditing = !!transactionId;
  const { addTransaction, updateTransaction, fetchTransactionById } =
    useTransactionStore();
  const { addRecurring } = useRecurringStore();
  const { categories, fetchCategories, getCategoryById } = useCategoryStore();
  const { fetchAccounts, accounts } = useAccountStore();
  const { fetchSettings, appTheme, autoFocusAmount } = useSettingsStore();
  const { showToast } = useToastStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [transactionType, setTransactionType] = useState<
    "expense" | "income" | "transfer"
  >("expense");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [locationDialogVisible, setLocationDialogVisible] = useState(false);
  const [locationData, setLocationData] = useState<{
    name: string;
    coords: any;
  } | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(getTransactionSchema(t)),
    defaultValues: {
      type: "expense",
      amount: "",
      accountId: "",
      categoryId: "",
      note: "",
      date: new Date().toISOString(),
      includeInReport: true,
      isRecurring: false,
      frequency: "monthly",
    },
  });

  const handleNoteBlur = useCallback(
    async (note: string) => {
      if (!watch("categoryId") || watch("categoryId") === "") {
        const suggestedId = await SmartCategorization.suggestCategory(note);
        if (suggestedId) {
          setValue("categoryId", suggestedId);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }
    },
    [watch, setValue],
  );

  const handleScanComplete = useCallback(
    async (result: OCRResult) => {
      if (result.amount) {
        setValue("amount", result.amount.toString());
      }
      if (result.merchant) {
        setValue("note", result.merchant);
        // Trigger smart categorization for the merchant name
        handleNoteBlur(result.merchant);
      }
      if (result.date) {
        setValue("date", result.date);
      }
      setShowScanner(false);
      const toastMessage =
        result.source === "voice"
          ? t("transactions.success_extract_voice")
          : t("transactions.success_extract_ocr");
      showToast(toastMessage);
    },
    [setValue, handleNoteBlur, showToast, t],
  );

  useEffect(() => {
    if (ocrData) {
      handleScanComplete(ocrData);
    }
  }, [ocrData, handleScanComplete]);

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
            includeInReport: !transaction.excludeFromReport,
            isRecurring: false,
            frequency: "monthly",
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
      setIsLoading(true);
      if (data.type !== "transfer" && !data.categoryId) {
        Alert.alert(t("common.error"), t("transactions.error_no_category"));
        return;
      }

      if (data.type === "transfer" && !data.toAccountId) {
        Alert.alert(t("common.error"), t("transactions.error_no_to_account"));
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
          excludeFromReport: !data.includeInReport,
        });
        const toastState = useToastStore.getState();
        if (!(toastState.isVisible && toastState.type === "error")) {
          showToast(t("transactions.success_update"));
        }
      } else {
        await addTransaction({
          type: data.type,
          amount: Number(data.amount),
          accountId: data.accountId,
          toAccountId: data.toAccountId,
          categoryId: data.categoryId,
          note: data.note || "",
          date: data.date,
          excludeFromReport: !data.includeInReport,
        });
        const toastState = useToastStore.getState();
        if (!(toastState.isVisible && toastState.type === "error")) {
          showToast(t("transactions.success_add"));
        }

        // Nếu là giao dịch định kỳ, tạo thêm bản ghi định kỳ
        if (data.isRecurring) {
          await addRecurring({
            type: data.type,
            amount: Number(data.amount),
            accountId: data.accountId,
            toAccountId: data.toAccountId,
            categoryId: data.categoryId,
            note: data.note || "",
            frequency: data.frequency,
            startDate: data.date,
          });
        }

        // --- Logic Tự học Nhắc nhở theo vị trí ---
        const { locationReminderEnabled } = useSettingsStore.getState();
        if (locationReminderEnabled && !isEditing) {
          try {
            const coords = await LocationService.getCurrentLocation();
            if (coords) {
              const categoryName =
                data.type === "transfer"
                  ? t("transactions.transfer")
                  : getCategoryById(data.categoryId || "")?.name ||
                    t("dashboard.unclassified");

              setLocationData({ name: categoryName, coords });
              setLocationDialogVisible(true);
            }
          } catch (error) {
            console.error("Self-learning location error:", error);
          }
        }
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      Alert.alert(t("common.error"), t("transactions.error_save_transaction"));
    } finally {
      setIsLoading(false);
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

        <View className="px-6 mt-4">
          <GlassCard
            intensity={isLight ? 85 : 25}
            borderRadius={24}
            className="p-5"
          >
            <AmountInput
              control={control}
              errors={errors}
              isLight={isLight}
              textColor={textColor}
              subTextColor={subTextColor}
              transactionType={transactionType}
              noPadding={true}
              noCard={true}
              autoFocus={autoFocusAmount && !isEditing}
            />

            <View
              className={`h-[1px] w-full mb-5 ${
                isLight ? "bg-slate-200/50" : "bg-white/10"
              }`}
            />

            <View className="gap-6">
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

              <AccountSelector
                control={control}
                accounts={accounts}
                transactionType={transactionType}
                currentAccountId={currentAccountId}
                textColor={textColor}
                isLight={isLight}
                errors={errors}
              />

              <TransactionDetails
                control={control}
                isLight={isLight}
                textColor={textColor}
                onShowDatePicker={() => setShowDatePicker(true)}
                onNoteBlur={handleNoteBlur}
                errors={errors}
              />

              <SubmitButton
                isEditing={isEditing}
                transactionType={transactionType}
                onPress={handleSubmit(onSubmit)}
              />

              {onCancel && (
                <TouchableOpacity
                  onPress={onCancel}
                  className="mt-2 items-center py-3"
                >
                  <Text className={`${subTextColor} font-bold`}>
                    {t("transactions.cancel")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        </View>
      </View>

      <DatePicker
        visible={showDatePicker}
        value={new Date(watch("date"))}
        onClose={() => setShowDatePicker(false)}
        onChange={(date) => {
          setValue("date", date.toISOString());
        }}
        isLight={isLight}
        language={useSettingsStore.getState().language}
        t={t}
      />
      <LoadingOverlay visible={isLoading} isLight={isLight} />
      {showScanner && (
        <Modal
          visible={showScanner}
          animationType="slide"
          transparent={false}
          onRequestClose={() => setShowScanner(false)}
        >
          <View style={StyleSheet.absoluteFill} className="bg-black">
            <OCRScanner
              onScanComplete={handleScanComplete}
              onClose={() => setShowScanner(false)}
            />
          </View>
        </Modal>
      )}

      <Dialog
        visible={locationDialogVisible}
        onClose={() => setLocationDialogVisible(false)}
        onConfirm={async () => {
          if (locationData) {
            const success = await LocationService.addGeofence(
              locationData.name,
              locationData.coords.latitude,
              locationData.coords.longitude,
            );
            if (success) {
              showToast(
                t("settings.location_saved", "Đã lưu địa điểm nhắc nhở!"),
              );
              await LocationService.startGeofencing();
            }
          }
          setLocationDialogVisible(false);
        }}
        title={t("settings.location_reminder")}
        description={t("settings.save_location_prompt", {
          name: locationData?.name,
          defaultValue: `Bạn có muốn mình nhắc ghi chép mỗi khi bạn rời khỏi khu vực "${locationData?.name}" này không?`,
        })}
        confirmLabel={t("common.yes", "Đồng ý")}
        cancelLabel={t("common.no", "Để sau")}
        isDanger={false}
        icon={MapPin}
      />
    </View>
  );
};

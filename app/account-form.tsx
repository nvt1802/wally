import { AccountForm } from "@/components/accounts/AccountForm";
import { SettlementModal } from "@/components/accounts/SettlementModal";
import { Dialog } from "@/components/ui/Dialog";
import { useAccountStore } from "@/store/useAccountStore";
import { useToastStore } from "@/store/useToastStore";
import { Account, AccountType } from "@/types";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";
import { useSettingsStore } from "@/store/useSettingsStore";

const getAccountSchema = (t: any) =>
  z
    .object({
      name: z.string().min(1, t("accounts.error_name_required")),
      type: z.enum(["cash", "bank", "e-wallet", "savings", "investment"]),
      initialBalance: z.union([z.string(), z.number()]).optional(),
      color: z.string().min(1),
      icon: z.string().min(1),
      bankName: z.string().optional(),
      interestRate: z.union([z.string(), z.number()]).optional(),
      term: z.union([z.string(), z.number()]).optional(),
      startDate: z.string().optional(),
      sourceAccountId: z.string().optional(),
      assetQuantity: z.union([z.string(), z.number()]).optional(),
      assetPurchasePrice: z.union([z.string(), z.number()]).optional(),
      assetUnit: z.string().optional(),
      assetType: z.string().optional(),
      assetPurchaseDate: z.string().optional(),
      receivingAccountId: z.string().optional(),
    })
    .refine(
      (data) => {
        if (
          (data.type === "savings" || data.type === "investment") &&
          !data.sourceAccountId
        ) {
          return false;
        }
        return true;
      },
      {
        message: t("accounts.error_source_required"),
        path: ["sourceAccountId"],
      },
    );

type AccountFormData = any;

export default function AccountFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; type?: string }>();
  const { id, type } = params;
  
  const {
    accounts,
    addAccount,
    updateAccount,
    deleteAccount,
    settleSavingsAccount,
  } = useAccountStore();
  const { showToast } = useToastStore();
  const { appTheme } = useSettingsStore();
  const { t } = useTranslation();
  const { textColor, subTextColor, primary, isLight } = useThemeColors();
  
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [settleModalVisible, setSettleModalVisible] = useState(false);
  const [settleAmount, setSettleAmount] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const modalScrollViewRef = React.useRef<ScrollView>(null);

  const editingAccount = id ? accounts.find(a => a.id === id) : null;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(getAccountSchema(t)),
    defaultValues: {
      name: "",
      type: (type as any) || "bank",
      initialBalance: "0",
      color: "#5B7FFF",
      icon: "Wallet",
      bankName: "",
      interestRate: "",
      term: "",
      startDate: new Date().toISOString().split("T")[0],
      sourceAccountId: "",
      assetQuantity: "",
      assetPurchasePrice: "",
      assetUnit: t("accounts.asset_unit_gold"),
      assetType: "gold",
      assetPurchaseDate: new Date().toISOString().split("T")[0],
      receivingAccountId: "",
    },
  });

  useEffect(() => {
    if (editingAccount) {
      reset({
        name: editingAccount.name,
        type: editingAccount.type as any,
        initialBalance: editingAccount.initialBalance.toString(),
        currency: editingAccount.currency || "VND",
        color: editingAccount.color || "#5B7FFF",
        icon: editingAccount.icon || "Wallet",
        bankName: editingAccount.bankName || "",
        interestRate: editingAccount.interestRate?.toString() || "",
        term: editingAccount.term?.toString() || "",
        startDate: editingAccount.startDate
          ? editingAccount.startDate.split("T")[0]
          : new Date().toISOString().split("T")[0],
        sourceAccountId: editingAccount.sourceAccountId || "",
        assetQuantity: editingAccount.assetQuantity?.toString() || "",
        assetPurchasePrice: editingAccount.assetPurchasePrice?.toString() || "",
        assetUnit: editingAccount.assetUnit || t("accounts.asset_unit_gold"),
        assetType: editingAccount.assetType || "gold",
        assetPurchaseDate:
          editingAccount.assetPurchaseDate || new Date().toISOString().split("T")[0],
        receivingAccountId: editingAccount.receivingAccountId || "",
      });
    } else if (type) {
      setValue("type", type as any);
      if (type === "savings") {
        setValue("color", "#4ADE80");
        setValue("icon", "PiggyBank");
      } else if (type === "investment") {
        setValue("color", "#EAB308");
        setValue("icon", "TrendingUp");
      }
    }
  }, [editingAccount, type, reset, setValue, t]);

  const onSubmit = async (data: any) => {
    try {
      const cleanBalance = (data.initialBalance || "0")
        .toString()
        .replace(/[^0-9.-]/g, "");
      const cleanQuantity = data.assetQuantity
        ? data.assetQuantity.toString().replace(/[^0-9.-]/g, "")
        : "0";
      const cleanPurchasePrice = data.assetPurchasePrice
        ? data.assetPurchasePrice.toString().replace(/[^0-9.-]/g, "")
        : "0";

      const accountData: any = {
        name: data.name,
        type: data.type as AccountType,
        currency: data.currency || "VND",
        color: data.color,
        icon: data.icon,
      };

      if (data.type === "investment") {
        const quantity = parseFloat(cleanQuantity) || 0;
        const purchasePrice = parseFloat(cleanPurchasePrice) || 0;
        accountData.assetQuantity = quantity;
        accountData.assetPurchasePrice = purchasePrice;
        accountData.assetUnit = data.assetUnit;
        accountData.assetType = data.assetType;
        accountData.assetPurchaseDate = data.assetPurchaseDate;
        accountData.initialBalance = quantity * purchasePrice;
      } else {
        accountData.initialBalance = parseFloat(cleanBalance) || 0;
      }

      if (data.type === "savings") {
        const cleanRate = data.interestRate
          ? data.interestRate.toString().replace(/[^0-9.-]/g, "")
          : "";
        const cleanTerm = data.term
          ? data.term.toString().replace(/[^0-9]/g, "")
          : "";

        accountData.bankName = data.bankName;
        accountData.interestRate = cleanRate ? parseFloat(cleanRate) : null;
        accountData.term = cleanTerm ? parseInt(cleanTerm) : null;
        accountData.startDate = data.startDate;
        accountData.sourceAccountId = data.sourceAccountId;
        accountData.receivingAccountId = data.receivingAccountId;
      }

      if (data.type === "investment") {
        accountData.sourceAccountId = data.sourceAccountId;
      }

      if (editingAccount) {
        await updateAccount(editingAccount.id, accountData);
        showToast(t("accounts.success_update"));
      } else {
        await addAccount(accountData);
        showToast(t("accounts.success_add"));
      }
      router.back();
    } catch (error: any) {
      console.error("Submit error:", error);
      showToast(`${t("accounts.error_save")}: ${error.message || ""}`, "error");
    }
  };

  const handleDelete = async () => {
    if (!editingAccount || isDeleting) return;

    try {
      setIsDeleting(true);
      await deleteAccount(editingAccount.id);
      setDeleteModalVisible(false);
      showToast(t("accounts.success_delete"), "info");
      router.back();
    } catch (error) {
      console.error("Delete error:", error);
      showToast(t("accounts.error_delete"), "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSettle = async () => {
    if (!editingAccount || !settleAmount) {
      showToast(t("accounts.settle_input_error"), "error");
      return;
    }
    try {
      await settleSavingsAccount(editingAccount.id, parseFloat(settleAmount));
      setSettleModalVisible(false);
      setSettleAmount("");
      showToast(t("accounts.success_settle"), "info");
      router.back();
    } catch (error) {
      console.error("Settle error:", error);
      showToast(t("accounts.error_settle"), "error");
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="pt-[60px] pb-5 px-5 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-11 h-11 rounded-full bg-white/10 items-center justify-center border border-white/10"
        >
          <ChevronLeft size={24} color={isLight ? "#1F2937" : "white"} />
        </TouchableOpacity>
        <Text className={`${textColor} text-xl font-black`}>
          {editingAccount ? t("accounts.edit_account") : t("accounts.add_account")}
        </Text>
        <View className="w-11" />
      </View>

      <ScrollView
        ref={modalScrollViewRef}
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <AccountForm
          form={
            {
              control,
              handleSubmit,
              reset,
              setValue,
              watch,
              formState: { errors },
            } as any
          }
          editingAccount={editingAccount || null}
          onDelete={() => setDeleteModalVisible(true)}
          onSubmit={onSubmit}
          onFormError={() => showToast(t("accounts.validation_error"), "error")}
          accounts={accounts}
          modalScrollViewRef={modalScrollViewRef}
          onSettle={() => {
            setSettleAmount(editingAccount?.currentBalance.toString() || "");
            setSettleModalVisible(true);
          }}
        />
      </ScrollView>

      <SettlementModal
        visible={settleModalVisible}
        onClose={() => setSettleModalVisible(false)}
        onConfirm={handleSettle}
        amount={settleAmount}
        onAmountChange={setSettleAmount}
      />

      <Dialog
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={handleDelete}
        title={t("accounts.delete_confirm_title")}
        description={
          <Text className={`${subTextColor} text-sm text-center leading-5`}>
            {t("accounts.delete_confirm_desc", { name: editingAccount?.name })}
          </Text>
        }
        confirmLabel={
          isDeleting ? t("accounts.deleting") : t("accounts.confirm_delete")
        }
        isLoading={isDeleting}
      />
    </ImageBackground>
  );
}

import { AccountCard } from "@/components/accounts/AccountCard";
import { AccountForm } from "@/components/accounts/AccountForm";
import { GoalSummaryCard } from "@/components/accounts/GoalSummaryCard";
import { InvestmentGroup } from "@/components/accounts/InvestmentGroup";
import { SettlementModal } from "@/components/accounts/SettlementModal";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useGoalStore } from "@/store/useGoalStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { Account, AccountType } from "@/types";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  ChevronDown,
  ChevronUp,
  Coins,
  Landmark,
  Plus,
  Wallet,
} from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  LayoutAnimation,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";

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

type AccountFormData = any; // Dùng any tạm thời để tránh lỗi type sâu với Zod/HookForm khi thêm nhiều trường optional

export default function AccountsScreen() {
  const router = useRouter();
  const {
    accounts,
    fetchAccounts,
    addAccount,
    updateAccount,
    deleteAccount,
    settleSavingsAccount,
  } = useAccountStore();
  const { goals, fetchGoals } = useGoalStore();
  const { showToast } = useToastStore();
  const { exchangeRates, appTheme, fetchSettings } = useSettingsStore();
  const { t } = useTranslation();
  const { textColor, subTextColor, isLight } = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const modalScrollViewRef = React.useRef<ScrollView>(null);

  const [settleModalVisible, setSettleModalVisible] = useState(false);
  const [settleAmount, setSettleAmount] = useState("");
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {
      consumer: true,
      savings: true,
    },
  );

  useEffect(() => {
    fetchAccounts();
    fetchGoals();
    fetchSettings();
  }, [fetchAccounts, fetchGoals, fetchSettings]);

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
      type: "bank",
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

  const openAddModal = () => {
    setEditingAccount(null);
    reset({
      name: "",
      type: "bank",
      initialBalance: "",
      currency: "VND",
      color: "#5B7FFF",
      icon: "Wallet",
      bankName: "",
      interestRate: undefined,
      term: undefined,
      startDate: new Date().toISOString().split("T")[0],
      sourceAccountId: "",
      assetQuantity: "",
      assetPurchasePrice: "",
      assetUnit: t("accounts.asset_unit_gold"),
      assetType: "gold",
      assetPurchaseDate: new Date().toISOString().split("T")[0],
      receivingAccountId: "",
    });
    setModalVisible(true);
  };

  const openAddModalWithType = (type: "savings" | "investment") => {
    setEditingAccount(null);
    reset({
      name: "",
      type: type,
      initialBalance: "",
      currency: "VND",
      color: type === "savings" ? "#4ADE80" : "#EAB308",
      icon: type === "savings" ? "PiggyBank" : "TrendingUp",
      bankName: "",
      interestRate: undefined,
      term: undefined,
      startDate: new Date().toISOString().split("T")[0],
      sourceAccountId: "",
      assetQuantity: "",
      assetPurchasePrice: "",
      assetUnit: t("accounts.asset_unit_gold"),
      assetType: "gold",
      assetPurchaseDate: new Date().toISOString().split("T")[0],
      receivingAccountId: "",
    });
    setModalVisible(true);
  };

  const openEditModal = (account: Account) => {
    setEditingAccount(account);
    reset({
      name: account.name,
      type: account.type as any,
      initialBalance: account.initialBalance.toString(),
      currency: account.currency || "VND",
      color: account.color || "#5B7FFF",
      icon: account.icon || "Wallet",
      bankName: account.bankName || "",
      interestRate: account.interestRate?.toString() || "",
      term: account.term?.toString() || "",
      startDate: account.startDate
        ? account.startDate.split("T")[0]
        : new Date().toISOString().split("T")[0],
      sourceAccountId: account.sourceAccountId || "",
      assetQuantity: account.assetQuantity?.toString() || "",
      assetPurchasePrice: account.assetPurchasePrice?.toString() || "",
      assetUnit: account.assetUnit || t("accounts.asset_unit_gold"),
      assetType: account.assetType || "gold",
      assetPurchaseDate:
        account.assetPurchaseDate || new Date().toISOString().split("T")[0],
      receivingAccountId: account.receivingAccountId || "",
    });
    setModalVisible(true);
  };

  const onSubmit = async (data: any) => {
    try {
      // Làm sạch dữ liệu số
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
        // initialBalance cho tích lũy = số lượng * giá mua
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
      setModalVisible(false);
    } catch (error: any) {
      console.error("Submit error:", error);
      showToast(`${t("accounts.error_save")}: ${error.message || ""}`, "error");
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
    showToast(t("accounts.validation_error"), "error");
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!editingAccount || isDeleting) return;

    try {
      setIsDeleting(true);
      await deleteAccount(editingAccount.id);
      setDeleteModalVisible(false);
      setModalVisible(false);
      showToast(t("accounts.success_delete"), "info");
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
      setModalVisible(false);
      setSettleAmount("");
      showToast(t("accounts.success_settle"), "info");
    } catch (error) {
      console.error("Settle error:", error);
      showToast(t("accounts.error_settle"), "error");
    }
  };

  const consumerAccounts = accounts.filter((acc) =>
    ["cash", "bank", "e-wallet"].includes(acc.type),
  );
  const savingsAccounts = accounts.filter((acc) => acc.type === "savings");
  const investmentAccounts = accounts.filter(
    (acc) => acc.type === "investment",
  );

  interface AssetGroup {
    type: string;
    accounts: Account[];
    totalQuantity: number;
    totalInitialValue: number;
    totalCurrentValue: number;
  }

  // Nhóm tài sản theo loại (ví dụ: Gold)
  const groupedAssets = useMemo<AssetGroup[]>(() => {
    const groups: Record<string, AssetGroup> = {};

    investmentAccounts.forEach((acc) => {
      const type = acc.assetType || "other";
      if (!groups[type]) {
        groups[type] = {
          type,
          accounts: [],
          totalQuantity: 0,
          totalInitialValue: 0,
          totalCurrentValue: 0,
        };
      }

      const currentPrice = exchangeRates[type] || acc.assetPurchasePrice || 0;
      const currentValue = (acc.assetQuantity || 0) * currentPrice;

      groups[type].accounts.push({
        ...acc,
        currentBalance: currentValue, // Cập nhật giá trị hiện tại dựa trên tỷ giá
      });
      groups[type].totalQuantity += acc.assetQuantity || 0;
      groups[type].totalInitialValue +=
        (acc.assetQuantity || 0) * (acc.assetPurchasePrice || 0);
      groups[type].totalCurrentValue += currentValue;
    });

    return Object.values(groups);
  }, [investmentAccounts, exchangeRates]);

  const toggleGroup = (type: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedGroups((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const goalSummary = useMemo(() => {
    const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);
    const progress = totalTarget > 0 ? totalCurrent / totalTarget : 0;
    return { totalTarget, totalCurrent, progress, count: goals.length };
  }, [goals]);

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView
        className="flex-1 px-5 pt-[60px]"
        contentContainerStyle={{ paddingBottom: 160 }}
      >
        <View className="flex-row justify-between items-center mb-8">
          <View>
            <Text className={`${textColor} text-3xl font-black tracking-tight`}>
              {t("accounts.title")}
            </Text>
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px]`}
            >
              {t("accounts.subtitle")}
            </Text>
          </View>
        </View>

        <GoalSummaryCard
          totalTarget={goalSummary.totalTarget}
          totalCurrent={goalSummary.totalCurrent}
          progress={goalSummary.progress}
          count={goalSummary.count}
          onPress={() => {
            Haptics.selectionAsync();
            router.push("/goals");
          }}
        />

        {/* 1. Tài khoản tiêu dùng */}
        <View className="mb-8">
          <View className="flex-row items-center justify-between mb-4">
            <TouchableOpacity
              className="flex-row items-center gap-2 py-2"
              onPress={() => {
                Haptics.selectionAsync();
                toggleGroup("consumer");
              }}
              activeOpacity={0.7}
            >
              <View className="w-1.5 h-1.5 rounded-full bg-blue-400/40" />
              <Text
                className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
              >
                {t("accounts.consumer_section")}
              </Text>
              {expandedGroups["consumer"] ? (
                <ChevronUp
                  size={14}
                  color={isLight ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)"}
                />
              ) : (
                <ChevronDown
                  size={14}
                  color={isLight ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)"}
                />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                openAddModal();
              }}
              className="w-6 h-6 rounded-full bg-blue-500/20 items-center justify-center"
            >
              <Plus size={14} color="#5B7FFF" />
            </TouchableOpacity>
          </View>

          {expandedGroups["consumer"] &&
            (consumerAccounts.length === 0 ? (
              <TouchableOpacity onPress={openAddModal}>
                <GlassCard intensity={15} className="border-blue-500/10">
                  <View className="flex-row items-center opacity-40">
                    <View className="w-12 h-12 rounded-2xl bg-blue-500/10 items-center justify-center mr-4">
                      <Wallet size={24} color="#5B7FFF" />
                    </View>
                    <View>
                      <Text className={`${textColor} text-base font-bold`}>
                        {t("accounts.placeholder_consumer")}
                      </Text>
                      <Text className={`${subTextColor} text-xs`}>
                        {t("accounts.placeholder_consumer_desc")}
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            ) : (
              consumerAccounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  onPress={openEditModal}
                />
              ))
            ))}
        </View>

        {/* 2. Tài khoản tiết kiệm */}
        <View className="mb-8">
          <View className="flex-row items-center justify-between mb-4">
            <TouchableOpacity
              className="flex-row items-center gap-2 py-2"
              onPress={() => {
                Haptics.selectionAsync();
                toggleGroup("savings");
              }}
              activeOpacity={0.7}
            >
              <View className="w-1.5 h-1.5 rounded-full bg-green-400/40" />
              <Text
                className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
              >
                {t("accounts.savings_section")}
              </Text>
              {expandedGroups["savings"] ? (
                <ChevronUp
                  size={14}
                  color={isLight ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)"}
                />
              ) : (
                <ChevronDown
                  size={14}
                  color={isLight ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)"}
                />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                openAddModalWithType("savings");
              }}
              className="w-6 h-6 rounded-full bg-green-500/20 items-center justify-center"
            >
              <Plus size={14} color="#4ADE80" />
            </TouchableOpacity>
          </View>

          {expandedGroups["savings"] &&
            (savingsAccounts.length === 0 ? (
              <TouchableOpacity onPress={() => openAddModalWithType("savings")}>
                <GlassCard intensity={15} className="border-green-500/10">
                  <View className="flex-row items-center opacity-40">
                    <View className="w-12 h-12 rounded-2xl bg-green-500/10 items-center justify-center mr-4">
                      <Landmark size={24} color="#4ADE80" />
                    </View>
                    <View>
                      <Text className={`${textColor} text-base font-bold`}>
                        {t("accounts.placeholder_savings")}
                      </Text>
                      <Text className={`${subTextColor} text-xs`}>
                        {t("accounts.placeholder_savings_desc")}
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            ) : (
              savingsAccounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  onPress={openEditModal}
                />
              ))
            ))}
        </View>

        {/* 3. Tích lũy */}
        <View className="mb-8">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-2">
              <View className="w-1.5 h-1.5 rounded-full bg-yellow-500/40" />
              <Text
                className={`${subTextColor} text-[10px] font-black tracking-widest uppercase`}
              >
                {t("accounts.investment_section")}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => openAddModalWithType("investment")}
              className="w-6 h-6 rounded-full bg-yellow-500/20 items-center justify-center"
            >
              <Plus size={14} color="#EAB308" />
            </TouchableOpacity>
          </View>

          {groupedAssets.length === 0 ? (
            <TouchableOpacity
              onPress={() => openAddModalWithType("investment")}
            >
              <GlassCard intensity={15} className="border-yellow-500/10">
                <View className="flex-row items-center opacity-40">
                  <View className="w-12 h-12 rounded-2xl bg-yellow-500/10 items-center justify-center mr-4">
                    <Coins size={24} color="#EAB308" />
                  </View>
                  <View>
                    <Text className={`${textColor} text-base font-bold`}>
                      {t("accounts.placeholder_investment")}
                    </Text>
                    <Text className={`${subTextColor} text-xs`}>
                      {t("accounts.placeholder_investment_desc")}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          ) : (
            <View className="gap-2">
              {groupedAssets.map((group) => (
                <InvestmentGroup
                  key={group.type}
                  group={group}
                  isExpanded={expandedGroups[group.type]}
                  onToggle={toggleGroup}
                  onEditAccount={openEditModal}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal CRUD Tài khoản */}
      <BottomSheet
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setDeleteModalVisible(false);
        }}
        title={
          editingAccount
            ? t("accounts.edit_account")
            : t("accounts.add_account")
        }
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
          editingAccount={editingAccount}
          onDelete={() => setDeleteModalVisible(true)}
          onSubmit={onSubmit}
          onFormError={onFormError}
          accounts={accounts}
          modalScrollViewRef={modalScrollViewRef}
          onSettle={() => {
            setSettleAmount(editingAccount?.currentBalance.toString() || "");
            setSettleModalVisible(true);
          }}
        />
      </BottomSheet>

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

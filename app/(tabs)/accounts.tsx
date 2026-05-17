import { AccountCard } from "@/components/accounts/AccountCard";
import { GoalSummaryCard } from "@/components/accounts/GoalSummaryCard";
import { InvestmentGroup } from "@/components/accounts/InvestmentGroup";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useGoalStore } from "@/store/useGoalStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { Account } from "@/types";
import { formatCurrency } from "@/utils/format";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  ChevronDown,
  ChevronUp,
  Coins,
  Landmark,
  Layers,
  Plus,
  Wallet,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  LayoutAnimation,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AccountsScreen() {
  const router = useRouter();
  const { accounts, fetchAccounts, deleteAccount } = useAccountStore();
  const { goals, fetchGoals } = useGoalStore();
  const { exchangeRates, appTheme, fetchSettings, hideBalance } =
    useSettingsStore();
  const { showToast } = useToastStore();
  const { t } = useTranslation();
  const { textColor, subTextColor, subText, isLight, primary } =
    useThemeColors();

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {
      consumer: true,
      savings: true,
    },
  );

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchAccounts();
    fetchGoals();
    fetchSettings();
  }, [fetchAccounts, fetchGoals, fetchSettings]);

  const openAddModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push("/account-form");
  };

  const openAddModalWithType = (type: "savings" | "investment") => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/account-form", params: { type } });
  };

  const openEditModal = (account: Account) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/account-form", params: { id: account.id } });
  };

  const confirmDelete = (account: Account) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setAccountToDelete(account);
    setDeleteModalVisible(true);
  };

  const handleDelete = async () => {
    if (!accountToDelete || isDeleting) return;
    try {
      setIsDeleting(true);
      await deleteAccount(accountToDelete.id);
      showToast(t("accounts.success_delete"), "info");
      setDeleteModalVisible(false);
    } catch (error) {
      console.error("Delete error:", error);
      showToast(t("accounts.error_delete"), "error");
    } finally {
      setIsDeleting(false);
      setAccountToDelete(null);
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
        currentBalance: currentValue,
      });
      groups[type].totalQuantity += acc.assetQuantity || 0;
      groups[type].totalInitialValue +=
        (acc.assetQuantity || 0) * (acc.assetPurchasePrice || 0);
      groups[type].totalCurrentValue += currentValue;
    });

    return Object.values(groups);
  }, [investmentAccounts, exchangeRates]);

  const consumerTotal = useMemo(
    () =>
      consumerAccounts.reduce((sum, acc) => sum + (acc.currentBalance || 0), 0),
    [consumerAccounts],
  );

  const savingsTotal = useMemo(
    () =>
      savingsAccounts.reduce((sum, acc) => sum + (acc.currentBalance || 0), 0),
    [savingsAccounts],
  );

  const investmentTotal = useMemo(
    () =>
      groupedAssets.reduce((sum, group) => sum + group.totalCurrentValue, 0),
    [groupedAssets],
  );

  const totalAssets = useMemo(
    () => consumerTotal + savingsTotal + investmentTotal,
    [consumerTotal, savingsTotal, investmentTotal],
  );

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

  const renderSectionHeader = (
    title: string,
    count: number,
    type: string,
    color: string,
    onAdd: () => void,
    totalValue?: number,
  ) => (
    <View className="flex-row items-center justify-between mb-3 mt-4">
      <TouchableOpacity
        className="flex-1 flex-row items-center justify-between"
        onPress={() => {
          Haptics.selectionAsync();
          toggleGroup(type);
        }}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center">
          <View
            className="w-1 h-5 rounded-full mr-3"
            style={{ backgroundColor: color }}
          />
          <View>
            <Text
              className={`${textColor} text-base font-black tracking-tight`}
            >
              {title}
            </Text>
            <Text
              className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest opacity-50`}
            >
              {count} {t("accounts.count_suffix", "tài khoản")}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          {!expandedGroups[type] && totalValue !== undefined && (
            <View
              className={`px-3 py-1.5 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/10"} border ${isLight ? "border-black/5" : "border-white/5"}`}
            >
              <Text className={`${textColor} text-[13px] font-black`}>
                {formatCurrency(totalValue, hideBalance)}
              </Text>
            </View>
          )}
          <View className="opacity-30">
            {expandedGroups[type] ? (
              <ChevronUp size={18} color={textColor} />
            ) : (
              <ChevronDown size={18} color={textColor} />
            )}
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          Haptics.selectionAsync();
          onAdd();
        }}
        className={`ml-4 w-9 h-9 rounded-2xl items-center justify-center ${isLight ? "bg-white shadow-sm" : "bg-white/10"} border border-white/10`}
      >
        <Plus size={18} color={color} strokeWidth={3} />
      </TouchableOpacity>
    </View>
  );

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <ScrollView
        className="flex-1 px-5 pt-[50px]"
        contentContainerStyle={{ paddingBottom: 160 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-8 px-1">
          <View className="flex-row items-center gap-3 mb-1">
            <View
              className={`w-10 h-10 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
            >
              <Layers size={22} color={primary} />
            </View>
            <View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {t("accounts.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px]`}
              >
                {t("accounts.subtitle")}
              </Text>
            </View>
          </View>
        </View>

        {/* Total Assets Overview Card */}
        <GlassCard
          intensity={isLight ? 85 : 25}
          borderRadius={28}
          className="p-5 mb-5"
        >
          <Text
            className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px] mb-1`}
          >
            {t("accounts.total_assets", "Tổng tài sản")}
          </Text>
          <Text className={`${textColor} text-3xl font-black mb-4`}>
            {formatCurrency(totalAssets, hideBalance)}
          </Text>

          <View
            className={`h-[1px] w-full ${isLight ? "bg-black/5" : "bg-white/5"} mb-4`}
          />

          <View className="flex-row justify-between">
            <View className="items-center flex-1 border-r border-slate-200/10 dark:border-white/5">
              <Text
                className={`${subTextColor} text-[8px] font-bold uppercase mb-0.5`}
              >
                {t("accounts.consumer", "Tiêu dùng")}
              </Text>
              <Text className={`${textColor} text-[11px] font-black`}>
                {formatCurrency(consumerTotal, hideBalance)}
              </Text>
            </View>
            <View className="items-center flex-1 border-r border-slate-200/10 dark:border-white/5">
              <Text
                className={`${subTextColor} text-[8px] font-bold uppercase mb-0.5`}
              >
                {t("accounts.savings", "Tiết kiệm")}
              </Text>
              <Text className={`${textColor} text-[11px] font-black`}>
                {formatCurrency(savingsTotal, hideBalance)}
              </Text>
            </View>
            <View className="items-center flex-1">
              <Text
                className={`${subTextColor} text-[8px] font-bold uppercase mb-0.5`}
              >
                {t("accounts.investment", "Tích lũy")}
              </Text>
              <Text className={`${textColor} text-[11px] font-black`}>
                {formatCurrency(investmentTotal, hideBalance)}
              </Text>
            </View>
          </View>
        </GlassCard>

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
          {renderSectionHeader(
            t("accounts.consumer_section"),
            consumerAccounts.length,
            "consumer",
            "#3B82F6",
            openAddModal,
            consumerTotal,
          )}

          {expandedGroups["consumer"] &&
            (consumerAccounts.length === 0 ? (
              <TouchableOpacity onPress={openAddModal} activeOpacity={0.8}>
                <GlassCard
                  className="py-10 items-center border-dashed border-blue-500/20"
                  borderRadius={32}
                >
                  <View className="w-14 h-14 rounded-3xl bg-blue-500/10 items-center justify-center mb-4">
                    <Wallet size={32} color="#3B82F6" opacity={0.6} />
                  </View>
                  <Text className={`${textColor} text-base font-black mb-1`}>
                    {t("accounts.placeholder_consumer")}
                  </Text>
                  <Text className={`${subTextColor} text-xs text-center px-6`}>
                    {t("accounts.placeholder_consumer_desc")}
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            ) : (
              consumerAccounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  onPress={openEditModal}
                  onDelete={confirmDelete}
                />
              ))
            ))}
        </View>

        {/* 2. Tài khoản tiết kiệm */}
        <View className="mb-8">
          {renderSectionHeader(
            t("accounts.savings_section"),
            savingsAccounts.length,
            "savings",
            "#10B981",
            () => openAddModalWithType("savings"),
            savingsTotal,
          )}

          {expandedGroups["savings"] &&
            (savingsAccounts.length === 0 ? (
              <TouchableOpacity
                onPress={() => openAddModalWithType("savings")}
                activeOpacity={0.8}
              >
                <GlassCard
                  className="py-10 items-center border-dashed border-emerald-500/20"
                  borderRadius={32}
                >
                  <View className="w-14 h-14 rounded-3xl bg-emerald-500/10 items-center justify-center mb-4">
                    <Landmark size={32} color="#10B981" opacity={0.6} />
                  </View>
                  <Text className={`${textColor} text-base font-black mb-1`}>
                    {t("accounts.placeholder_savings")}
                  </Text>
                  <Text className={`${subTextColor} text-xs text-center px-6`}>
                    {t("accounts.placeholder_savings_desc")}
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            ) : (
              savingsAccounts.map((acc) => (
                <AccountCard
                  key={acc.id}
                  account={acc}
                  onPress={openEditModal}
                  onDelete={confirmDelete}
                />
              ))
            ))}
        </View>

        {/* 3. Tích lũy */}
        <View className="mb-8">
          {renderSectionHeader(
            t("accounts.investment_section"),
            investmentAccounts.length,
            "investment",
            "#EAB308",
            () => openAddModalWithType("investment"),
            investmentTotal,
          )}

          {expandedGroups["investment"] &&
            (groupedAssets.length === 0 ? (
              <TouchableOpacity
                onPress={() => openAddModalWithType("investment")}
                activeOpacity={0.8}
              >
                <GlassCard
                  className="py-10 items-center border-dashed border-yellow-500/20"
                  borderRadius={32}
                >
                  <View className="w-14 h-14 rounded-3xl bg-yellow-500/10 items-center justify-center mb-4">
                    <Coins size={32} color="#EAB308" opacity={0.6} />
                  </View>
                  <Text className={`${textColor} text-base font-black mb-1`}>
                    {t("accounts.placeholder_investment")}
                  </Text>
                  <Text className={`${subTextColor} text-xs text-center px-6`}>
                    {t("accounts.placeholder_investment_desc")}
                  </Text>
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
                    onDeleteAccount={confirmDelete}
                  />
                ))}
              </View>
            ))}
        </View>
      </ScrollView>

      <Dialog
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={handleDelete}
        title={t("accounts.delete_confirm_title")}
        description={
          <Text
            style={{ color: subText }}
            className="text-sm text-center leading-5"
          >
            {t("accounts.delete_confirm_desc", { name: accountToDelete?.name })}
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

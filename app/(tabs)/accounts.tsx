import { AccountCard } from "@/components/accounts/AccountCard";
import { InvestmentGroup } from "@/components/accounts/InvestmentGroup";
import { SettlementModal } from "@/components/accounts/SettlementModal";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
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
  const { accounts, fetchAccounts, deleteAccount, settleSavingsAccount } = useAccountStore();
  const {
    exchangeRates,
    appTheme,
    backgroundImageSetting,
    fetchSettings,
    hideBalance,
  } = useSettingsStore();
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

  const [settleModalVisible, setSettleModalVisible] = useState(false);
  const [settleAmount, setSettleAmount] = useState("");
  const [settlingAccount, setSettlingAccount] = useState<Account | null>(null);
  const [settleInfo, setSettleInfo] = useState<{
    principal: number;
    interest: number;
    total: number;
    isMatured: boolean;
    days: number;
  } | null>(null);

  useEffect(() => {
    fetchAccounts();
    fetchSettings();
  }, [fetchAccounts, fetchSettings]);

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

  const handleSettleAccountDirectly = (account: Account) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    const principal = account.initialBalance;
    const rate = account.interestRate || 0;
    const term = account.term || 0;
    const start = new Date(account.startDate || account.createdAt);
    
    const maturity = new Date(start);
    maturity.setMonth(start.getMonth() + term);
    
    const now = new Date();
    const isMatured = now >= maturity;
    
    let interest = 0;
    let diffDays = 0;
    
    if (isMatured) {
      const diffTime = Math.abs(maturity.getTime() - start.getTime());
      diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      interest = principal * (rate / 100) * (diffDays / 365);
    } else {
      const diffTime = Math.max(0, now.getTime() - start.getTime());
      diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      interest = principal * (0.2 / 100) * (diffDays / 365);
    }
    
    const total = principal + interest;
    
    setSettlingAccount(account);
    setSettleInfo({
      principal,
      interest,
      total,
      isMatured,
      days: diffDays,
    });
    setSettleAmount(Math.round(total).toString());
    setSettleModalVisible(true);
  };

  const handleConfirmSettle = async () => {
    if (!settlingAccount || !settleAmount) return;
    try {
      await settleSavingsAccount(settlingAccount.id, parseFloat(settleAmount));
      setSettleModalVisible(false);
      setSettlingAccount(null);
      setSettleAmount("");
      showToast(t("accounts.success_settle"), "info");
    } catch (error) {
      console.error("Direct settle error:", error);
      showToast(t("accounts.error_settle"), "error");
    }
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
        <View
          className="flex-row items-center"
          style={{ flex: 1, flexShrink: 1, marginRight: 8 }}
        >
          <View
            className="w-1.5 h-6 rounded-full mr-3 shadow-sm"
            style={{ backgroundColor: color, flexShrink: 0 }}
          />
          <View style={{ flex: 1, flexShrink: 1 }}>
            <Text
              className={`${textColor} text-base font-black tracking-tight`}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {title}
            </Text>
            <Text
              className={`${subTextColor} text-[10px] font-extrabold uppercase tracking-widest opacity-50 mt-0.5`}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {count} {t("accounts.count_suffix", "tài khoản")}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3" style={{ flexShrink: 0 }}>
          {!expandedGroups[type] && totalValue !== undefined && (
            <View
              className="px-2.5 py-1 rounded-xl border shadow-sm"
              style={{
                backgroundColor: color + "10",
                borderColor: color + "20",
              }}
            >
              <Text className="text-[12px] font-black" style={{ color: color }}>
                {formatCurrency(totalValue, hideBalance)}
              </Text>
            </View>
          )}
          <View className="opacity-40">
            {expandedGroups[type] ? (
              <ChevronUp size={16} color={textColor} />
            ) : (
              <ChevronDown size={16} color={textColor} />
            )}
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          Haptics.selectionAsync();
          onAdd();
        }}
        className="ml-3.5 w-8.5 h-8.5 rounded-xl items-center justify-center border shadow-sm"
        style={{
          backgroundColor: color + "15",
          borderColor: color + "25",
          flexShrink: 0,
          width: 34,
          height: 34,
        }}
      >
        <Plus size={16} color={color} strokeWidth={3} />
      </TouchableOpacity>
    </View>
  );

  return (
    <ImageBackground
      source={getAppBackground(appTheme, backgroundImageSetting)}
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

          {/* Segmented Asset Allocation Bar */}
          {totalAssets > 0 && (
            <View
              className="h-2 w-full rounded-full overflow-hidden flex-row mb-5"
              style={{
                backgroundColor: isLight
                  ? "rgba(0,0,0,0.05)"
                  : "rgba(255,255,255,0.05)",
              }}
            >
              {consumerTotal > 0 && (
                <View
                  style={{ width: `${(consumerTotal / totalAssets) * 100}%` }}
                  className="h-full bg-blue-500"
                />
              )}
              {savingsTotal > 0 && (
                <View
                  style={{ width: `${(savingsTotal / totalAssets) * 100}%` }}
                  className="h-full bg-emerald-500"
                />
              )}
              {investmentTotal > 0 && (
                <View
                  style={{ width: `${(investmentTotal / totalAssets) * 100}%` }}
                  className="h-full bg-yellow-500"
                />
              )}
            </View>
          )}

          <View
            className={`h-[1px] w-full ${isLight ? "bg-black/5" : "bg-white/5"} mb-4`}
          />

          <View className="flex-row justify-between">
            <View className="items-center flex-1 border-r border-slate-200/10 dark:border-white/5">
              <View className="flex-row items-center gap-1.5 mb-1 justify-center">
                <View className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-sm" />
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-wider`}
                >
                  {t("accounts.consumer", "Tiêu dùng")}
                </Text>
              </View>
              <Text className={`${textColor} text-[13px] font-black`}>
                {formatCurrency(consumerTotal, hideBalance)}
              </Text>
            </View>
            <View className="items-center flex-1 border-r border-slate-200/10 dark:border-white/5">
              <View className="flex-row items-center gap-1.5 mb-1 justify-center">
                <View className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm" />
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-wider`}
                >
                  {t("accounts.savings", "Tiết kiệm")}
                </Text>
              </View>
              <Text className={`${textColor} text-[13px] font-black`}>
                {formatCurrency(savingsTotal, hideBalance)}
              </Text>
            </View>
            <View className="items-center flex-1">
              <View className="flex-row items-center gap-1.5 mb-1 justify-center">
                <View className="w-1.5 h-1.5 rounded-full bg-yellow-500 shadow-sm" />
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-wider`}
                >
                  {t("accounts.investment", "Tích lũy")}
                </Text>
              </View>
              <Text className={`${textColor} text-[13px] font-black`}>
                {formatCurrency(investmentTotal, hideBalance)}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* 1. Tài khoản tiêu dùng */}
        <View className="mb-4">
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
                  className="py-8 items-center border border-dashed border-blue-500/30"
                  borderRadius={28}
                  style={{ backgroundColor: "rgba(59, 130, 246, 0.03)" }}
                >
                  <View className="w-12 h-12 rounded-2xl bg-blue-500/10 items-center justify-center mb-3 shadow-sm border border-blue-500/10">
                    <Wallet size={26} color="#3B82F6" />
                  </View>
                  <Text className={`${textColor} text-base font-black mb-1`}>
                    {t("accounts.placeholder_consumer")}
                  </Text>
                  <Text
                    className={`${subTextColor} text-xs text-center px-8 opacity-75 mb-3.5`}
                  >
                    {t("accounts.placeholder_consumer_desc")}
                  </Text>
                  <Text className="text-xs font-black text-blue-500">
                    + Thêm tài khoản mới →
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
        <View className="mb-4">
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
                  className="py-8 items-center border border-dashed border-emerald-500/30"
                  borderRadius={28}
                  style={{ backgroundColor: "rgba(16, 185, 129, 0.03)" }}
                >
                  <View className="w-12 h-12 rounded-2xl bg-emerald-500/10 items-center justify-center mb-3 shadow-sm border border-emerald-500/10">
                    <Landmark size={26} color="#10B981" />
                  </View>
                  <Text className={`${textColor} text-base font-black mb-1`}>
                    {t("accounts.placeholder_savings")}
                  </Text>
                  <Text
                    className={`${subTextColor} text-xs text-center px-8 opacity-75 mb-3.5`}
                  >
                    {t("accounts.placeholder_savings_desc")}
                  </Text>
                  <Text className="text-xs font-black text-emerald-500">
                    + Tạo sổ tiết kiệm ngay →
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
                  onSettle={handleSettleAccountDirectly}
                />
              ))
            ))}
        </View>

        {/* 3. Tích lũy */}
        <View className="mb-4">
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
                  className="py-8 items-center border border-dashed border-yellow-500/30"
                  borderRadius={28}
                  style={{ backgroundColor: "rgba(234, 179, 8, 0.03)" }}
                >
                  <View className="w-12 h-12 rounded-2xl bg-yellow-500/10 items-center justify-center mb-3 shadow-sm border border-yellow-500/10">
                    <Coins size={26} color="#EAB308" />
                  </View>
                  <Text className={`${textColor} text-base font-black mb-1`}>
                    {t("accounts.placeholder_investment")}
                  </Text>
                  <Text
                    className={`${subTextColor} text-xs text-center px-8 opacity-75 mb-3.5`}
                  >
                    {t("accounts.placeholder_investment_desc")}
                  </Text>
                  <Text className="text-xs font-black text-yellow-500">
                    + Thêm tài sản đầu tiên →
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

      <SettlementModal
        visible={settleModalVisible}
        onClose={() => setSettleModalVisible(false)}
        onConfirm={handleConfirmSettle}
        amount={settleAmount}
        onAmountChange={setSettleAmount}
        settleInfo={settleInfo}
      />
    </ImageBackground>
  );
}

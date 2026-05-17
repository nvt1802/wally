import { TransactionListItem } from "@/components/transactions/TransactionListItem";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { Transaction } from "@/types";
import { formatCurrency } from "@/utils/format";
import { getAppBackground, useThemeColors } from "@/utils/theme";

import { useAuthStore } from "@/store/useAuthStore";
import { format } from "date-fns";
import { enUS as enLocale, vi as viLocale } from "date-fns/locale";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ChevronLeft,
  ChevronRight,
  History,
  Search,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  RefreshControl,
  SectionList,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function TransactionsScreen() {
  const router = useRouter();
  const { transactions, fetchTransactions, deleteTransaction, isLoading } =
    useTransactionStore();
  const { fetchCategories, getCategoryById } = useCategoryStore();
  const { fetchAccounts, getAccountById } = useAccountStore();
  const { showToast } = useToastStore();
  const { appTheme, backgroundImageSetting, fetchSettings, hideBalance } =
    useSettingsStore();
  const { textColor, subTextColor, primary, isLight } = useThemeColors();

  const { t, i18n } = useTranslation();
  const { user } = useAuthStore();
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [currentDate, setCurrentDate] = useState(new Date());
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(
    null,
  );
  const [showShared, setShowShared] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dateLocale = i18n.language === "vi" ? viLocale : enLocale;

  const monthString = format(currentDate, "yyyy-MM");
  const monthDisplay = format(currentDate, t("transactions.month_format"));

  const loadData = useCallback(() => {
    fetchTransactions(monthString);
    fetchAccounts();
    fetchCategories();
  }, [fetchTransactions, monthString, fetchAccounts, fetchCategories]);

  useFocusEffect(
    useCallback(() => {
      loadData();
      fetchSettings();
    }, [loadData, fetchSettings]),
  );

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const isSharedMatch = showShared
        ? true
        : !t.walletId || t.walletId === user?.uid;
      if (!isSharedMatch) return false;

      if (!searchQuery) return true;

      const category = t.categoryId ? getCategoryById(t.categoryId) : null;
      const query = searchQuery.toLowerCase();

      return (
        (t.note || "").toLowerCase().includes(query) ||
        (category?.name || "").toLowerCase().includes(query) ||
        t.amount.toString().includes(query)
      );
    });
  }, [transactions, showShared, searchQuery, user?.uid, getCategoryById]);

  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense };
  }, [filteredTransactions]);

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
      showToast(t("transactions.success_delete"));
      setDeleteModalVisible(false);
      setTransactionToDelete(null);
    } catch (error) {
      console.error("Error deleting transaction:", error);
      showToast(t("transactions.error_delete"), "error");
    }
  };

  const sections = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};

    filteredTransactions.forEach((t) => {
      const dateKey = format(new Date(t.date), "yyyy-MM-dd");
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(t);
    });

    return Object.entries(groups)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, items]) => ({
        title: date,
        data: [{ id: date, items }], // One item per section containing all transactions for that day
      }));
  }, [filteredTransactions]);

  return (
    <ImageBackground
      source={getAppBackground(appTheme, backgroundImageSetting)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="flex-1 px-5 pt-[60px]">
        {/* Header Section */}
        <View className="flex-row items-center justify-between mb-8">
          <View className="flex-row items-center gap-3">
            <View
              className={`w-10 h-10 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
            >
              <History size={22} color={primary} />
            </View>
            <View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {t("transactions.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px]`}
              >
                {t("transactions.subtitle")}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowShared(!showShared);
            }}
            className={`flex-row items-center px-3 py-1.5 rounded-full border ${showShared ? "bg-blue-500/10 border-blue-500/30" : "bg-black/5 border-black/10"}`}
            style={
              !showShared && !isLight
                ? {
                    backgroundColor: "rgba(255,255,255,0.05)",
                    borderColor: "rgba(255,255,255,0.1)",
                  }
                : {}
            }
          >
            <Users size={12} color={showShared ? "#60A5FA" : iconColor} />
            <Text
              className={`ml-1.5 text-[9px] font-black uppercase tracking-wider ${showShared ? "text-blue-400" : subTextColor}`}
            >
              {showShared
                ? t("transactions.show_shared_on")
                : t("transactions.show_shared_off")}
            </Text>
          </TouchableOpacity>
        </View>

        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              changeMonth(-1);
            }}
            className={`w-9 h-9 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border ${isLight ? "border-black/10" : "border-white/10"}`}
          >
            <ChevronLeft size={18} color={iconColor} />
          </TouchableOpacity>

          <View className="items-center flex-row gap-2">
            <Text className={`${textColor} text-lg font-black`}>
              {monthDisplay}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              changeMonth(1);
            }}
            className={`w-9 h-9 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border ${isLight ? "border-black/10" : "border-white/10"}`}
          >
            <ChevronRight size={18} color={iconColor} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <GlassCard className="mb-4 px-3 py-0.5" borderRadius={18}>
          <View className="flex-row items-center">
            <Search
              size={16}
              color={subTextColor === "text-slate-500" ? "#64748B" : "#94A3B8"}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t(
                "transactions.search_placeholder",
                "Tìm kiếm ghi chú, danh mục...",
              )}
              placeholderTextColor={isLight ? "#94A3B8" : "#64748B"}
              className={`flex-1 h-10 ml-2 text-[13px] font-bold ${textColor}`}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <X size={16} color={iconColor} opacity={0.5} />
              </TouchableOpacity>
            )}
          </View>
        </GlassCard>

        <GlassCard className="mb-5" borderRadius={20}>
          <View
            className={`flex-row items-center justify-between p-3 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"}`}
          >
            <View className="flex-row items-center justify-between flex-1 px-2">
              <View className="flex-row items-center gap-2">
                <View className="w-8 h-8 rounded-full bg-green-500/10 items-center justify-center">
                  <TrendingUp size={14} color="#22C55E" />
                </View>
                <View>
                  <Text className="text-green-500/60 text-[8px] font-black uppercase">
                    {t("transactions.income")}
                  </Text>
                  <Text className={`${textColor} text-[14px] font-black`}>
                    {formatCurrency(stats.income, hideBalance)}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center gap-2">
                <View className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center">
                  <TrendingDown size={14} color="#EF4444" />
                </View>
                <View>
                  <Text className="text-red-500/60 text-[8px] font-black uppercase">
                    {t("transactions.expense")}
                  </Text>
                  <Text className={`${textColor} text-[14px] font-black`}>
                    {formatCurrency(stats.expense, hideBalance)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </GlassCard>

        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 160 }}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={loadData}
              tintColor={isLight ? "#0F172A" : "#fff"}
            />
          }
          renderItem={({ item }) => (
            <GlassCard
              intensity={25}
              borderRadius={24}
              className="p-0 overflow-hidden"
            >
              {item.items.map((trans, idx) => (
                <TransactionListItem
                  key={trans.id}
                  item={trans}
                  category={
                    trans.categoryId ? getCategoryById(trans.categoryId) : null
                  }
                  account={getAccountById(trans.accountId)}
                  toAccount={
                    trans.toAccountId ? getAccountById(trans.toAccountId) : null
                  }
                  isLast={idx === item.items.length - 1}
                  isLight={isLight}
                  textColor={textColor}
                  subTextColor={subTextColor}
                  hideBalance={hideBalance}
                  userUid={user?.uid}
                  t={t}
                  onDelete={handleDelete}
                  onEdit={(id) => {
                    router.push({
                      pathname: "/transaction-form",
                      params: { id },
                    });
                  }}
                />
              ))}
            </GlassCard>
          )}
          renderSectionHeader={({ section: { title } }) => (
            <View className="flex-row items-center gap-2 mb-3 mt-6 ml-1">
              <View
                className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-slate-900/20" : "bg-white/20"}`}
              />
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px]`}
              >
                {format(new Date(title), t("transactions.date_format"), {
                  locale: dateLocale,
                })}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text
                className={`${subTextColor} text-sm font-black uppercase tracking-widest`}
              >
                {searchQuery
                  ? t("transactions.no_results", "Không có kết quả")
                  : t("transactions.empty")}
              </Text>
            </View>
          }
        />
      </View>

      <Dialog
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={confirmDelete}
        title={t("transactions.delete_title")}
        description={t("transactions.delete_desc")}
        confirmLabel={t("transactions.delete_confirm")}
      />
    </ImageBackground>
  );
}

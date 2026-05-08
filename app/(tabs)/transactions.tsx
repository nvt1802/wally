import { TransactionEditForm } from "@/components/transactions/TransactionEditForm";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { Transaction } from "@/types";
import { formatCurrency } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";

import { useAuthStore } from "@/store/useAuthStore";
import { format } from "date-fns";
import { enUS as enLocale, vi as viLocale } from "date-fns/locale";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function TransactionsScreen() {
  const { transactions, fetchTransactions, deleteTransaction, isLoading } =
    useTransactionStore();
  const { fetchCategories, getCategoryById } = useCategoryStore();
  const { fetchAccounts, getAccountById } = useAccountStore();
  const { showToast } = useToastStore();
  const { appTheme, fetchSettings, hideBalance } = useSettingsStore();

  const { t, i18n } = useTranslation();
  const { user } = useAuthStore();
  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const dateLocale = i18n.language === "vi" ? viLocale : enLocale;

  const [currentDate, setCurrentDate] = useState(new Date());
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(
    null,
  );
  const [editingTransactionId, setEditingTransactionId] = useState<
    string | null
  >(null);
  const [showShared, setShowShared] = useState(false);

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
      if (showShared) return true;
      return !t.walletId || t.walletId === user?.uid;
    });
  }, [transactions, showShared, user?.uid]);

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
          Haptics.selectionAsync();
        }}
        onLongPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setEditingTransactionId(item.id);
          setEditModalVisible(true);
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
              (item.type === "transfer"
                ? t("transactions.transfer")
                : category?.name)}
          </Text>
          <View className="flex-row items-center gap-1">
            <Text className={`${subTextColor} text-[9px] font-medium`}>
              {item.type === "transfer"
                ? `${account?.name}${account?.walletId && account?.ownerId !== user?.uid ? " (S)" : ""} → ${toAccount?.name}${toAccount?.walletId && toAccount?.ownerId !== user?.uid ? " (S)" : ""}`
                : account?.name}
              {" • "}
              {format(new Date(item.date), "HH:mm")}
            </Text>
            {account?.walletId && account?.ownerId !== user?.uid && (
              <Users size={8} color="#60A5FA" />
            )}
          </View>
        </View>

        <View className="items-end mr-3">
          <Text
            className={`text-[14px] font-black ${item.type === "income" ? "text-green-400" : item.type === "expense" ? "text-red-400" : "text-blue-400"}`}
          >
            {item.type === "income" ? "+" : item.type === "expense" ? "-" : ""}
            {formatCurrency(item.amount, hideBalance).replace("₫", "")}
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

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};

    filteredTransactions.forEach((t) => {
      const dateKey = format(new Date(t.date), "yyyy-MM-dd");
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(t);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredTransactions]);

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="flex-1 px-5 pt-[60px]">
        {/* Header Section */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text className={`${textColor} text-3xl font-black tracking-tight`}>
              {t("transactions.title")}
            </Text>
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mt-0.5`}
            >
              {t("transactions.subtitle")}
            </Text>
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

        <View className="flex-row items-center justify-between mb-5">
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

        <GlassCard className="mb-5" borderRadius={20}>
          <View
            className={`flex-row items-center justify-between p-2.5 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"}`}
          >
              <View className="flex-row items-center gap-4">
                <View className="flex-row items-center gap-1.5">
                  <TrendingUp size={12} color="#4ADE80" />
                  <View>
                    <Text className="text-green-400/60 text-[7px] font-black uppercase">
                      {t("transactions.income")}
                    </Text>
                    <Text className={`${textColor} text-[13px] font-black`}>
                      {formatCurrency(stats.income, hideBalance)}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center gap-1.5">
                  <TrendingDown size={12} color="#F87171" />
                  <View>
                    <Text className="text-red-400/60 text-[7px] font-black uppercase">
                      {t("transactions.expense")}
                    </Text>
                    <Text className={`${textColor} text-[13px] font-black`}>
                      {formatCurrency(stats.expense, hideBalance)}
                    </Text>
                  </View>
                </View>
              </View>
              <View className="items-end">
                <Text
                  className={`${subTextColor} text-[7px] font-black uppercase`}
                >
                  {t("transactions.balance")}
                </Text>
                <Text
                  className={`${textColor} text-[13px] font-black ${stats.income - stats.expense >= 0 ? "text-green-400" : "text-red-400"}`}
                >
                  {formatCurrency(stats.income - stats.expense, hideBalance)}
                </Text>
              </View>
          </View>
        </GlassCard>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 160 }}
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
                {t("transactions.empty")}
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
                    {format(new Date(date), t("transactions.date_format"), {
                      locale: dateLocale,
                    })}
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
        visible={editModalVisible}
        onClose={() => {
          setEditModalVisible(false);
          setEditingTransactionId(null);
        }}
        title={t("transactions.edit_title")}
      >
        {editingTransactionId && (
          <TransactionEditForm
            transactionId={editingTransactionId}
            onSuccess={() => {
              setEditModalVisible(false);
              setEditingTransactionId(null);
              loadData();
            }}
            onCancel={() => {
              setEditModalVisible(false);
              setEditingTransactionId(null);
            }}
            onDelete={(id) => {
              setEditModalVisible(false);
              setEditingTransactionId(null);
              handleDelete(id);
            }}
          />
        )}
      </BottomSheet>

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

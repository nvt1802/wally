import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { useGoalStore } from "@/store/useGoalStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { Account, AccountType } from "@/types";
import { getIcon } from "@/utils/icons";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Coins,
  Flag,
  Plus,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ImageBackground,
  LayoutAnimation,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as z from "zod";

import DateTimePicker from "@react-native-community/datetimepicker";

const accountSchema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên tài khoản"),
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
});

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
  const { goldPrice, appTheme, fetchSettings, hideBalance } = useSettingsStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-white/40";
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

  const [showDatePicker, setShowDatePicker] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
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
      assetUnit: "Chỉ",
      assetType: "gold",
      assetPurchaseDate: new Date().toISOString().split("T")[0],
      receivingAccountId: "",
    },
  });

  const selectedType = watch("type");

  const formatCurrency = (amount: number) => {
    if (hideBalance) return "********";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const getAccountTypeLabel = (type: string) => {
    switch (type) {
      case "cash":
        return "Tiền mặt";
      case "bank":
        return "Ngân hàng";
      case "e-wallet":
        return "Ví điện tử";
      case "savings":
        return "Tiết kiệm";
      case "investment":
        return "Tích lũy";
      default:
        return "Khác";
    }
  };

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
      assetUnit: "Chỉ",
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
      assetUnit: "Chỉ",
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
      assetUnit: account.assetUnit || "Chỉ",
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

      if (editingAccount) {
        await updateAccount(editingAccount.id, accountData);
        showToast("Đã cập nhật tài khoản thành công");
      } else {
        await addAccount(accountData);
        showToast("Đã thêm tài khoản mới");
      }
      setModalVisible(false);
    } catch (error: any) {
      console.error("Submit error:", error);
      showToast(`Lỗi: ${error.message || "Không thể lưu tài khoản"}`, "error");
    }
  };

  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors);
    showToast("Vui lòng kiểm tra lại các trường thông tin", "error");
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!editingAccount || isDeleting) return;

    try {
      setIsDeleting(true);
      await deleteAccount(editingAccount.id);
      setDeleteModalVisible(false);
      setModalVisible(false);
      showToast("Đã xóa tài khoản thành công", "info");
    } catch (error) {
      console.error("Delete error:", error);
      showToast("Lỗi: Không thể xóa tài khoản", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSettle = async () => {
    if (!editingAccount || !settleAmount) {
      showToast("Vui lòng nhập số tiền nhận về", "error");
      return;
    }
    try {
      await settleSavingsAccount(editingAccount.id, parseFloat(settleAmount));
      setSettleModalVisible(false);
      setModalVisible(false);
      setSettleAmount("");
      showToast("Đã tất toán sổ tiết kiệm thành công", "info");
    } catch (error) {
      console.error("Settle error:", error);
      showToast("Lỗi khi tất toán sổ", "error");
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

      const currentPrice =
        type === "gold" ? goldPrice : acc.assetPurchasePrice || 0;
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
  }, [investmentAccounts, goldPrice]);

  const toggleGroup = (type: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedGroups((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const renderAccountItem = (acc: Account) => (
    <GlassCard key={acc.id} className="mb-4 p-0">
      <TouchableOpacity
        className="flex-row items-center p-4"
        onPress={() => openEditModal(acc)}
      >
        <View
          className="w-12 h-12 rounded-2xl items-center justify-center mr-4"
          style={{ backgroundColor: acc.color + "10" }}
        >
          {getIcon(acc.icon, 24, acc.color)}
        </View>
        <View className="flex-1">
          <Text className={`${textColor} text-base font-bold mb-1`}>
            {acc.name}
          </Text>
          <Text
            className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider`}
          >
            {acc.type === "savings" && acc.bankName
              ? acc.bankName
              : getAccountTypeLabel(acc.type)}
            {acc.type === "savings" && acc.interestRate
              ? ` • ${acc.interestRate}%`
              : ""}
            {acc.type === "investment" && acc.assetQuantity
              ? ` • ${acc.assetQuantity} ${acc.assetUnit}`
              : ""}
          </Text>
        </View>
        <View className="items-end">
          <Text className={`${textColor} text-lg font-black`}>
            {formatCurrency(acc.currentBalance)}
          </Text>
          {acc.type === "investment" && acc.assetPurchasePrice && (
            <View className="items-end">
              <Text className={`${subTextColor} text-[9px] font-bold`}>
                Lời:{" "}
                {formatCurrency(
                  acc.currentBalance -
                    (acc.assetQuantity || 0) * (acc.assetPurchasePrice || 0),
                )}
              </Text>
              <Text
                className={`text-[9px] font-bold ${acc.currentBalance >= (acc.assetQuantity || 0) * (acc.assetPurchasePrice || 0) ? "text-green-400" : "text-red-400"}`}
              >
                {acc.currentBalance >=
                (acc.assetQuantity || 0) * (acc.assetPurchasePrice || 0)
                  ? "+"
                  : ""}
                {(
                  (acc.currentBalance /
                    ((acc.assetQuantity || 0) * (acc.assetPurchasePrice || 0)) -
                    1) *
                  100
                ).toFixed(1)}
                %
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </GlassCard>
  );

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
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View className="flex-row justify-between items-center mb-8">
          <View>
            <Text className={`${textColor} text-3xl font-black tracking-tight`}>
              Tài khoản
            </Text>
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px]`}
            >
              Danh sách tài sản
            </Text>
          </View>
        </View>

        {/* 0. Mục tiêu tiết kiệm - New Feature Entry */}
        <TouchableOpacity
          className="mb-8"
          onPress={() => {
            Haptics.selectionAsync();
            router.push("/goals");
          }}
          activeOpacity={0.9}
        >
          <GlassCard
            className="p-4"
            borderRadius={24}
            intensity={isLight ? 80 : 30}
          >
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-2xl bg-blue-500/20 items-center justify-center">
                  <Target size={22} color="#5B7FFF" />
                </View>
                <View>
                  <Text className={`${textColor} text-sm font-black`}>
                    Mục tiêu tiết kiệm
                  </Text>
                  <Text
                    className={`${subTextColor} text-[10px] uppercase font-bold tracking-widest`}
                  >
                    {goalSummary.count} mục tiêu đang thực hiện
                  </Text>
                </View>
              </View>
              <ChevronRight
                size={18}
                color={isLight ? "#0F172A" : "white"}
                opacity={0.3}
              />
            </View>

            {goalSummary.count > 0 ? (
              <View>
                <View className="flex-row justify-between items-end mb-1">
                  <Text className={`${textColor} text-base font-black`}>
                    {formatCurrency(goalSummary.totalCurrent)}
                  </Text>
                  <Text className={`${subTextColor} text-[10px] font-black`}>
                    {(goalSummary.progress * 100).toFixed(0)}%
                  </Text>
                </View>
                <View
                  className={`h-1.5 w-full rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} overflow-hidden`}
                >
                  <View
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${goalSummary.progress * 100}%` }}
                  />
                </View>
              </View>
            ) : (
              <View className="flex-row items-center gap-2 opacity-60">
                <Flag size={12} color={isLight ? "#0F172A" : "white"} />
                <Text className={`${subTextColor} text-[10px] font-bold`}>
                  Bắt đầu lập kế hoạch cho tương lai của bạn
                </Text>
              </View>
            )}
          </GlassCard>
        </TouchableOpacity>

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
                Tài khoản tiêu dùng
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
                <GlassCard className="items-center py-6 border-dashed border-white/5">
                  <Text
                    className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest opacity-50`}
                  >
                    Chưa có tài khoản tiêu dùng
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            ) : (
              consumerAccounts.map(renderAccountItem)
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
                Tài khoản tiết kiệm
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
                <GlassCard className="items-center py-6 border-dashed border-white/5">
                  <Text
                    className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest opacity-50`}
                  >
                    Chưa có tài khoản tiết kiệm
                  </Text>
                </GlassCard>
              </TouchableOpacity>
            ) : (
              savingsAccounts.map(renderAccountItem)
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
                Tài sản tích lũy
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
                      Vàng, Chứng khoán...
                    </Text>
                    <Text className={`${subTextColor} text-xs`}>
                      Bấm để thêm tài sản
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </TouchableOpacity>
          ) : (
            groupedAssets.map((group) => (
              <View key={group.type} className="mb-4">
                <GlassCard
                  className="p-0 overflow-hidden"
                  intensity={expandedGroups[group.type] ? 40 : 30}
                >
                  <TouchableOpacity
                    className="flex-row items-center p-4"
                    onPress={() => toggleGroup(group.type)}
                  >
                    <View className="w-12 h-12 rounded-2xl items-center justify-center mr-4 bg-yellow-500/10">
                      <TrendingUp size={24} color="#EAB308" />
                    </View>
                    <View className="flex-1">
                      <Text className={`${textColor} text-base font-bold mb-1`}>
                        {group.type === "gold"
                          ? "Tổng Vàng"
                          : group.type === "investment"
                            ? "Tích lũy"
                            : group.type === "stock"
                              ? "Cổ phiếu"
                              : group.type.toUpperCase()}
                      </Text>
                      <Text
                        className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider`}
                      >
                        {group.totalQuantity.toFixed(2)}{" "}
                        {group.accounts[0]?.assetUnit || "đơn vị"}
                      </Text>
                    </View>
                    <View className="items-end mr-2">
                      <Text className={`${textColor} text-lg font-black`}>
                        {formatCurrency(group.totalCurrentValue)}
                      </Text>
                      <Text
                        className={`text-[10px] font-bold ${group.totalCurrentValue >= group.totalInitialValue ? "text-green-400" : "text-red-400"}`}
                      >
                        {group.totalCurrentValue >= group.totalInitialValue
                          ? "+"
                          : ""}
                        {(
                          (group.totalCurrentValue / group.totalInitialValue -
                            1) *
                          100
                        ).toFixed(1)}
                        %
                      </Text>
                    </View>
                    {expandedGroups[group.type] ? (
                      <ChevronUp size={16} color={isLight ? "#000" : "#fff"} />
                    ) : (
                      <ChevronDown
                        size={16}
                        color={isLight ? "#000" : "#fff"}
                      />
                    )}
                  </TouchableOpacity>

                  {expandedGroups[group.type] && (
                    <View className="bg-black/5 px-4 pb-2">
                      {group.accounts.map((acc) => (
                        <TouchableOpacity
                          key={acc.id}
                          className="flex-row items-center justify-between py-3 border-t border-black/5"
                          onPress={() => openEditModal(acc)}
                        >
                          <View>
                            <Text className={`${textColor} text-xs font-bold`}>
                              {acc.name}
                            </Text>
                            <Text className={`${subTextColor} text-[9px]`}>
                              Mua: {formatCurrency(acc.assetPurchasePrice || 0)}{" "}
                              / {acc.assetUnit}
                            </Text>
                          </View>
                          <View className="items-end">
                            <Text className={`${textColor} text-xs font-bold`}>
                              {formatCurrency(acc.currentBalance)}
                            </Text>
                            <Text
                              className={`text-[8px] font-bold ${acc.currentBalance >= acc.assetQuantity! * acc.assetPurchasePrice! ? "text-green-400" : "text-red-400"}`}
                            >
                              {(
                                (acc.currentBalance /
                                  (acc.assetQuantity! *
                                    acc.assetPurchasePrice!) -
                                  1) *
                                100
                              ).toFixed(1)}
                              %
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </GlassCard>
              </View>
            ))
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
        title={editingAccount ? "Chỉnh sửa tài khoản" : "Thêm tài khoản mới"}
      >
        <ScrollView
          ref={modalScrollViewRef}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <Text className={`${subTextColor} text-xs mb-2`}>
              {selectedType === "savings"
                ? "Tên sổ tiết kiệm"
                : "Tên tài khoản"}
            </Text>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={`${textColor} text-lg font-bold py-3 border-b border-black/10`}
                  placeholder={
                    selectedType === "savings"
                      ? "VD: Sổ tiết kiệm BIDV 01..."
                      : "VD: Vietcombank, Tiền ví..."
                  }
                  placeholderTextColor={
                    isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                  }
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            {errors.name && (
              <Text className="text-red-400 text-[10px] mt-1">
                {String(errors.name.message)}
              </Text>
            )}
          </View>

          {selectedType !== "savings" && (
            <View className="mb-6">
              <Text className={`${subTextColor} text-xs mb-3`}>
                Loại tài khoản
              </Text>
              <Controller
                control={control}
                name="type"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row flex-wrap gap-2">
                    {[
                      { id: "cash", label: "Tiền mặt", icon: "Wallet" },
                      {
                        id: "bank",
                        label: "Ngân hàng",
                        icon: "Landmark",
                      },
                      {
                        id: "e-wallet",
                        label: "Ví điện tử",
                        icon: "Coins",
                      },
                      {
                        id: "investment",
                        label: "Tích lũy",
                        icon: "TrendingUp",
                      },
                    ].map((type) => (
                      <TouchableOpacity
                        key={type.id}
                        className={`flex-row items-center px-3 py-2 rounded-xl border ${value === type.id ? "border-blue-400 bg-blue-400/10" : "border-black/10 bg-black/5"}`}
                        onPress={() => {
                          onChange(type.id);
                          setValue("icon", type.icon);
                        }}
                      >
                        <Text
                          className={`text-xs ${value === type.id ? "text-blue-400 font-bold" : textColor}`}
                        >
                          {type.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>
          )}

          {selectedType === "investment" && (
            <View className="mb-6">
              <Text
                className={`${subTextColor} text-[10px] mb-4 uppercase tracking-widest font-black`}
              >
                Chi tiết tài sản tích lũy
              </Text>

              <View className="flex-row gap-4 mb-4">
                <View className="flex-1">
                  <Text className={`${subTextColor} text-[10px] mb-1`}>
                    Loại tài sản
                  </Text>
                  <Controller
                    control={control}
                    name="assetType"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row gap-2">
                        {[
                          { id: "gold", label: "Vàng" },
                          { id: "stock", label: "Cổ phiếu" },
                          { id: "other", label: "Khác" },
                        ].map((t) => (
                          <TouchableOpacity
                            key={t.id}
                            onPress={() => onChange(t.id)}
                            className={`px-3 py-2 rounded-lg border ${value === t.id ? "border-yellow-400 bg-yellow-400/10" : "border-black/10"}`}
                          >
                            <Text
                              className={`text-[10px] font-bold ${value === t.id ? "text-yellow-400" : subTextColor}`}
                            >
                              {t.label}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  />
                </View>
              </View>

              <View className="flex-row gap-4 mb-4">
                <View className="flex-[2]">
                  <Text className={`${subTextColor} text-[10px] mb-1`}>
                    Số lượng
                  </Text>
                  <Controller
                    control={control}
                    name="assetQuantity"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        className={`${textColor} text-lg font-bold py-2 border-b border-black/10`}
                        placeholder="0.0"
                        placeholderTextColor={
                          isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                        }
                        keyboardType="numeric"
                        value={value}
                        onChangeText={onChange}
                      />
                    )}
                  />
                </View>
                <View className="flex-1">
                  <Text className={`${subTextColor} text-[10px] mb-1`}>
                    Đơn vị
                  </Text>
                  <Controller
                    control={control}
                    name="assetUnit"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        className={`${textColor} text-lg font-bold py-2 border-b border-black/10`}
                        placeholder="Chỉ"
                        placeholderTextColor={
                          isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                        }
                        value={value}
                        onChangeText={onChange}
                      />
                    )}
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className={`${subTextColor} text-[10px] mb-1`}>
                  Giá mua (VND/{watch("assetUnit") || "đơn vị"})
                </Text>
                <Controller
                  control={control}
                  name="assetPurchasePrice"
                  render={({ field: { onChange, value } }) => {
                    const displayValue = value
                      ? value
                          .toString()
                          .replace(/\D/g, "")
                          .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                      : "";
                    const handleTextChange = (text: string) => {
                      const numericValue = text.replace(/\D/g, "");
                      onChange(numericValue ? parseInt(numericValue, 10) : 0);
                    };
                    return (
                      <TextInput
                        className={`${textColor} text-lg font-bold py-2 border-b border-black/10`}
                        placeholder="0"
                        placeholderTextColor={
                          isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                        }
                        keyboardType="numeric"
                        value={displayValue}
                        onChangeText={handleTextChange}
                      />
                    );
                  }}
                />
              </View>

              <View className="mb-4">
                <Text className={`${subTextColor} text-[10px] mb-1`}>
                  Ngày mua
                </Text>
                <Controller
                  control={control}
                  name="assetPurchaseDate"
                  render={({ field: { value, onChange } }) => (
                    <View>
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(true)}
                        className="py-2 border-b border-black/5"
                        activeOpacity={0.7}
                      >
                        <View className="flex-row items-center gap-2">
                          <CalendarIcon
                            size={16}
                            color={
                              isLight
                                ? "rgba(15, 23, 42, 0.2)"
                                : "rgba(255,255,255,0.2)"
                            }
                          />
                          <Text className={`${textColor} text-sm`}>
                            {value
                              ? new Date(value).toLocaleDateString("vi-VN")
                              : "Chọn ngày"}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      {showDatePicker && (
                        <DateTimePicker
                          value={value ? new Date(value) : new Date()}
                          mode="date"
                          display={
                            Platform.OS === "ios" ? "spinner" : "default"
                          }
                          onChange={(event, selectedDate) => {
                            if (Platform.OS === "android") {
                              setShowDatePicker(false);
                            }
                            if (selectedDate) {
                              onChange(
                                selectedDate.toISOString().split("T")[0],
                              );
                            } else if (Platform.OS === "ios") {
                              setShowDatePicker(false);
                            }
                          }}
                        />
                      )}
                    </View>
                  )}
                />
              </View>

              <View className="p-3 rounded-xl bg-black/5 border border-black/10">
                <Text className={`${subTextColor} text-[10px] mb-1`}>
                  Tổng giá trị đầu tư ban đầu
                </Text>
                <Text className={`${textColor} text-xl font-black`}>
                  {formatCurrency(
                    parseFloat(
                      watch("assetQuantity")
                        ?.toString()
                        .replace(/[^0-9.]/g, "") || "0",
                    ) *
                      parseFloat(
                        watch("assetPurchasePrice")
                          ?.toString()
                          .replace(/[^0-9.]/g, "") || "0",
                      ) || 0,
                  )}
                </Text>
              </View>
            </View>
          )}

          {selectedType !== "investment" && (
            <View className="mb-6">
              <Text className={`${subTextColor} text-xs mb-2`}>
                {selectedType === "savings"
                  ? "Số tiền gửi (VND)"
                  : "Số dư ban đầu (VND)"}
              </Text>
              <Controller
                control={control}
                name="initialBalance"
                render={({ field: { onChange, value } }) => {
                  const displayValue = value
                    ? value
                        .toString()
                        .replace(/\D/g, "")
                        .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    : "";
                  const handleTextChange = (text: string) => {
                    const numericValue = text.replace(/\D/g, "");
                    onChange(numericValue ? parseInt(numericValue, 10) : 0);
                  };
                  return (
                    <TextInput
                      className={`${textColor} text-xl font-bold py-3 border-b border-black/10`}
                      placeholder="0"
                      placeholderTextColor={
                        isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                      }
                      keyboardType="numeric"
                      value={displayValue}
                      onChangeText={handleTextChange}
                      onFocus={() => {
                        setTimeout(() => {
                          modalScrollViewRef.current?.scrollToEnd({
                            animated: true,
                          });
                        }, 300);
                      }}
                    />
                  );
                }}
              />
              {errors.initialBalance && (
                <Text className="text-red-400 text-[10px] mt-1">
                  {String(errors.initialBalance.message)}
                </Text>
              )}
            </View>
          )}

          {selectedType === "savings" && (
            <View className="mb-6">
              <Text
                className={`${subTextColor} text-[10px] mb-4 uppercase tracking-widest font-black`}
              >
                Chi tiết tiết kiệm
              </Text>

              <View className="mb-4">
                <Text className={`${subTextColor} text-[10px] mb-1`}>
                  Ngân hàng
                </Text>
                <Controller
                  control={control}
                  name="bankName"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      className={`${textColor} text-base font-bold py-2 border-b border-black/5`}
                      placeholder="VD: Vietcombank, Techcombank..."
                      placeholderTextColor={
                        isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                      }
                      value={value}
                      onChangeText={onChange}
                    />
                  )}
                />
              </View>

              <View className="flex-row gap-4 mb-4">
                <View className="flex-1">
                  <Text className={`${subTextColor} text-[10px] mb-1`}>
                    Lãi suất (%/năm)
                  </Text>
                  <Controller
                    control={control}
                    name="interestRate"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        className={`${textColor} text-base font-bold py-2 border-b border-black/5`}
                        placeholder="0.0"
                        placeholderTextColor={
                          isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                        }
                        keyboardType="numeric"
                        value={value}
                        onChangeText={onChange}
                      />
                    )}
                  />
                </View>
                <View className="flex-1">
                  <Text className={`${subTextColor} text-[10px] mb-1`}>
                    Kỳ hạn (tháng)
                  </Text>
                  <Controller
                    control={control}
                    name="term"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        className={`${textColor} text-base font-bold py-2 border-b border-black/5`}
                        placeholder="12"
                        placeholderTextColor={
                          isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                        }
                        keyboardType="numeric"
                        value={value}
                        onChangeText={onChange}
                        onFocus={() => {
                          setTimeout(() => {
                            modalScrollViewRef.current?.scrollToEnd({
                              animated: true,
                            });
                          }, 300);
                        }}
                      />
                    )}
                  />
                </View>
              </View>

              <View className="mb-4">
                <Text className={`${subTextColor} text-[10px] mb-1`}>
                  Ngày gửi
                </Text>
                <Controller
                  control={control}
                  name="startDate"
                  render={({ field: { value, onChange } }) => (
                    <View>
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(true)}
                        className="py-2 border-b border-black/5"
                        activeOpacity={0.7}
                      >
                        <View className="flex-row items-center gap-2">
                          <CalendarIcon
                            size={16}
                            color={
                              isLight
                                ? "rgba(15, 23, 42, 0.2)"
                                : "rgba(255,255,255,0.2)"
                            }
                          />
                          <Text className={`${textColor} text-sm`}>
                            {value
                              ? new Date(value).toLocaleDateString("vi-VN")
                              : "Chọn ngày"}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      {showDatePicker && (
                        <DateTimePicker
                          value={value ? new Date(value) : new Date()}
                          mode="date"
                          display={
                            Platform.OS === "ios" ? "spinner" : "default"
                          }
                          onChange={(event, selectedDate) => {
                            if (Platform.OS === "android") {
                              setShowDatePicker(false);
                            }
                            if (selectedDate) {
                              onChange(
                                selectedDate.toISOString().split("T")[0],
                              );
                            } else if (Platform.OS === "ios") {
                              setShowDatePicker(false);
                            }
                          }}
                        />
                      )}
                    </View>
                  )}
                />
              </View>

              {!editingAccount && (
                <View className="mb-4">
                  <Text className={`${subTextColor} text-[10px] mb-3`}>
                    Nguồn tiền từ tài khoản
                  </Text>
                  <Controller
                    control={control}
                    name="sourceAccountId"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row flex-wrap gap-2">
                        {consumerAccounts.map((acc) => (
                          <TouchableOpacity
                            key={acc.id}
                            onPress={() => onChange(acc.id)}
                            activeOpacity={0.6}
                            className={`px-3 py-2 rounded-xl border ${value === acc.id ? "border-blue-400 bg-blue-400/10" : "border-black/5 bg-black/5"}`}
                          >
                            <Text
                              className={`text-[10px] ${value === acc.id ? "text-blue-400 font-bold" : subTextColor}`}
                            >
                              {acc.name}
                            </Text>
                            <Text className={`${subTextColor} text-[8px]`}>
                              {formatCurrency(acc.currentBalance)}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  />
                </View>
              )}

              <View className="mb-4">
                <Text className={`${subTextColor} text-[10px] mb-3`}>
                  Tài khoản nhận khi đáo hạn
                </Text>
                <Controller
                  control={control}
                  name="receivingAccountId"
                  render={({ field: { onChange, value } }) => (
                    <View className="flex-row flex-wrap gap-2">
                      {consumerAccounts.map((acc) => (
                        <TouchableOpacity
                          key={acc.id}
                          onPress={() => onChange(acc.id)}
                          activeOpacity={0.6}
                          className={`px-3 py-2 rounded-xl border ${value === acc.id ? "border-green-400 bg-green-400/10" : "border-black/5 bg-black/5"}`}
                        >
                          <Text
                            className={`text-[10px] ${value === acc.id ? "text-green-400 font-bold" : subTextColor}`}
                          >
                            {acc.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                />
              </View>

              {/* Interest Preview Card */}
              {watch("initialBalance") &&
                watch("interestRate") &&
                watch("term") && (
                  <View className="p-4 rounded-2xl bg-black/5 border border-black/10 mb-4">
                    <Text
                      className={`${subTextColor} text-[10px] uppercase font-black tracking-widest mb-3`}
                    >
                      Thông tin dự kiến
                    </Text>

                    <View className="flex-row justify-between mb-2">
                      <Text className={`${subTextColor} text-[10px]`}>
                        Ngày đáo hạn:
                      </Text>
                      <Text className={`${textColor} text-[10px] font-bold`}>
                        {(() => {
                          const date = new Date(watch("startDate"));
                          date.setMonth(
                            date.getMonth() + parseInt(watch("term") || 0),
                          );
                          return date.toLocaleDateString("vi-VN");
                        })()}
                      </Text>
                    </View>

                    <View className="flex-row justify-between mb-2">
                      <Text className={`${subTextColor} text-[10px]`}>
                        Tiền lãi ước tính:
                      </Text>
                      <Text className="text-green-400 text-[10px] font-bold">
                        {(() => {
                          const principal = parseFloat(
                            watch("initialBalance")
                              .toString()
                              .replace(/\D/g, "") || "0",
                          );
                          const rate = parseFloat(watch("interestRate") || "0");
                          const term = parseInt(watch("term") || "0");

                          const startDate = new Date(watch("startDate"));
                          const maturityDate = new Date(startDate);
                          maturityDate.setMonth(startDate.getMonth() + term);
                          const diffTime = Math.abs(
                            maturityDate.getTime() - startDate.getTime(),
                          );
                          const diffDays = Math.round(
                            diffTime / (1000 * 60 * 60 * 24),
                          );

                          const interest =
                            principal * (rate / 100) * (diffDays / 365);
                          return formatCurrency(interest);
                        })()}
                      </Text>
                    </View>

                    <View className="h-[1px] bg-black/5 my-2" />

                    <View className="flex-row justify-between">
                      <Text className={`${subTextColor} text-[10px]`}>
                        Tổng cộng nhận về:
                      </Text>
                      <Text className={`${textColor} text-base font-black`}>
                        {(() => {
                          const principal = parseFloat(
                            watch("initialBalance")
                              .toString()
                              .replace(/\D/g, "") || "0",
                          );
                          const rate = parseFloat(watch("interestRate") || "0");
                          const term = parseInt(watch("term") || "0");

                          const startDate = new Date(watch("startDate"));
                          const maturityDate = new Date(startDate);
                          maturityDate.setMonth(startDate.getMonth() + term);
                          const diffTime = Math.abs(
                            maturityDate.getTime() - startDate.getTime(),
                          );
                          const diffDays = Math.round(
                            diffTime / (1000 * 60 * 60 * 24),
                          );

                          const interest =
                            principal * (rate / 100) * (diffDays / 365);
                          return formatCurrency(principal + interest);
                        })()}
                      </Text>
                    </View>
                  </View>
                )}
            </View>
          )}

          <View className="mb-8 flex-row justify-between items-center">
            <View className="flex-1 mr-4">
              <Text className={`${subTextColor} text-xs mb-3`}>Màu sắc</Text>
              <Controller
                control={control}
                name="color"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row gap-3">
                    {[
                      "#5B7FFF",
                      "#10B981",
                      "#F59E0B",
                      "#EF4444",
                      "#8B5CF6",
                    ].map((color) => (
                      <TouchableOpacity
                        key={color}
                        className={`w-8 h-8 rounded-full border-2 ${value === color ? "border-white" : "border-transparent"}`}
                        style={{ backgroundColor: color }}
                        onPress={() => onChange(color)}
                      />
                    ))}
                  </View>
                )}
              />
            </View>
          </View>

          <View className="flex-row gap-4 mb-6">
            {editingAccount && (
              <TouchableOpacity
                onPress={() => setDeleteModalVisible(true)}
                className="flex-1 rounded-2xl py-4 items-center justify-center border bg-red-500/20 border-red-500/50"
              >
                <Trash2 size={20} color="#EF4444" />
              </TouchableOpacity>
            )}

            {editingAccount && editingAccount.type === "savings" && (
              <TouchableOpacity
                onPress={() => {
                  setSettleAmount(editingAccount.currentBalance.toString());
                  setSettleModalVisible(true);
                }}
                className="flex-1 bg-green-500/20 border border-green-500/50 rounded-2xl py-4 items-center justify-center"
              >
                <Check size={20} color="#10B981" />
              </TouchableOpacity>
            )}

            <Button
              title={editingAccount ? "Cập nhật" : "Tạo tài khoản"}
              onPress={handleSubmit(onSubmit, onFormError)}
              className={`rounded-2xl py-4 ${editingAccount && editingAccount.type === "savings" ? "flex-[2]" : "flex-[3]"} bg-blue-500`}
            />
          </View>
        </ScrollView>
      </BottomSheet>

      {/* Settlement Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={settleModalVisible}
        onRequestClose={() => setSettleModalVisible(false)}
      >
        <View
          className={`flex-1 justify-center items-center ${isLight ? "bg-white/90" : "bg-black/80"} px-6`}
        >
          <View
            className={`w-full p-6 ${isLight ? "bg-white" : "bg-[#1A1A1A]"} rounded-3xl border ${isLight ? "border-black/5" : "border-white/10 shadow-2xl"}`}
          >
            <Text
              className={`${textColor} text-xl font-black mb-2 text-center`}
            >
              Tất toán sổ tiết kiệm
            </Text>
            <Text className="text-red-400 text-xs font-bold text-center">
              Nhập tổng số tiền nhận về (gốc + lãi)
            </Text>

            <View className="mb-8">
              <TextInput
                className={`${textColor} text-3xl font-black py-4 border-b ${isLight ? "border-black/10" : "border-white/20"} text-center`}
                placeholder="0"
                placeholderTextColor={
                  isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                }
                keyboardType="numeric"
                autoFocus={true}
                value={
                  settleAmount
                    ? settleAmount
                        .replace(/\D/g, "")
                        .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    : ""
                }
                onChangeText={(text) =>
                  setSettleAmount(text.replace(/\D/g, ""))
                }
              />
              <Text className="text-blue-400 text-[10px] mt-2 text-center font-bold">
                VND
              </Text>
            </View>

            <View className="flex-row gap-4">
              <TouchableOpacity
                onPress={() => setSettleModalVisible(false)}
                className="flex-1 py-4 items-center justify-center"
              >
                <Text className={`${subTextColor} font-bold`}>Hủy bỏ</Text>
              </TouchableOpacity>
              <Button
                title="Xác nhận tất toán"
                onPress={handleSettle}
                className="flex-[2] bg-green-500 rounded-2xl py-4"
              />
            </View>
          </View>
        </View>
      </Modal>

      <Dialog
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={handleDelete}
        title="Xác nhận xóa?"
        description={
          <Text className={`${subTextColor} text-sm text-center leading-5`}>
            Tất cả dữ liệu giao dịch liên quan đến tài khoản{" "}
            <Text className={`${textColor} font-bold`}>
              {editingAccount?.name}
            </Text>{" "}
            sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác.
          </Text>
        }
        confirmLabel={isDeleting ? "Đang xóa..." : "Xác nhận xóa"}
        isLoading={isDeleting}
      />
    </ImageBackground>
  );
}

import { DatePicker } from "@/components/ui/DatePicker";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { LocalLLMService } from "@/services/LocalLLMService";
import { OCRService } from "@/services/OCRService";
import { useAccountStore } from "@/store/useAccountStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { SmartCategorization } from "@/utils/SmartCategorization";
import { formatCurrency, formatCurrencyInput } from "@/utils/format";
import { getIcon } from "@/utils/icons";
import { isLightTheme } from "@/utils/theme";
import { format } from "date-fns";
import * as Haptics from "expo-haptics";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import {
  AlertCircle,
  BarChart2,
  Calendar as CalendarIcon,
  Camera,
  ChevronRight,
  Image as ImageIcon,
  Plus,
  Scan,
  StickyNote,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface BatchItem {
  id: string;
  type: "expense" | "income";
  amount: string;
  categoryId: string;
  accountId: string;
  date: string;
  note: string;
  includeInReport: boolean;
}

interface BatchTransactionFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  scanTrigger?: number;
}

const createEmptyItem = (defaultAccountId = ""): BatchItem => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  type: "expense",
  amount: "",
  categoryId: "",
  accountId: defaultAccountId,
  date: new Date().toISOString(),
  note: "",
  includeInReport: true,
});

export const BatchTransactionForm: React.FC<BatchTransactionFormProps> = ({
  onSuccess,
  onCancel,
  scanTrigger = 0,
}) => {
  const { t } = useTranslation();
  const { addTransactionsBatch } = useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { accounts, fetchAccounts } = useAccountStore();
  const { fetchSettings, appTheme, language } = useSettingsStore();
  const { showToast } = useToastStore();
  const { user } = useAuthStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [activeDateItemId, setActiveDateItemId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isScanningImages, setIsScanningImages] = useState<boolean>(false);
  const [scanningCount, setScanningCount] = useState<number>(0);
  const [errorDialog, setErrorDialog] = useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({ visible: false, title: "", message: "" });
  const lastScanTriggerRef = useRef<number>(scanTrigger);

  const showErrorDialog = useCallback(
    (message: string, title = t("common.error")) => {
      setErrorDialog({ visible: true, title, message });
    },
    [t],
  );
  const [items, setItems] = useState<BatchItem[]>(() => [
    createEmptyItem(),
    createEmptyItem(),
  ]);

  useEffect(() => {
    fetchCategories();
    fetchAccounts();
    fetchSettings();
  }, [fetchCategories, fetchAccounts, fetchSettings]);

  const consumerAccounts = useMemo(
    () =>
      accounts.filter(
        (acc) => !["savings", "investment", "asset"].includes(acc.type),
      ),
    [accounts],
  );

  const defaultAccountId = consumerAccounts[0]?.id || "";

  // Assign default account to items that don't have one yet once accounts load
  useEffect(() => {
    if (!defaultAccountId) return;
    setItems((prev) => {
      const needsDefault = prev.some((item) => !item.accountId);
      if (!needsDefault) return prev;
      return prev.map((item) =>
        item.accountId ? item : { ...item, accountId: defaultAccountId },
      );
    });
  }, [defaultAccountId]);

  const updateItem = useCallback((id: string, patch: Partial<BatchItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }, []);

  const handleAddItem = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setItems((prev) => [...prev, createEmptyItem(defaultAccountId)]);
  }, [defaultAccountId]);

  const handleRemoveItem = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setItems((prev) =>
      prev.length > 1 ? prev.filter((i) => i.id !== id) : prev,
    );
  }, []);

  const handleNoteBlur = useCallback(
    async (item: BatchItem) => {
      if (!item.categoryId && item.note.trim()) {
        const suggestedId = await SmartCategorization.suggestCategory(
          item.note,
        );
        if (suggestedId) {
          updateItem(item.id, { categoryId: suggestedId });
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }
    },
    [updateItem],
  );

  const processScannedUris = useCallback(
    async (uris: string[]) => {
      if (uris.length === 0) return;

      try {
        setIsScanningImages(true);
        setScanningCount(uris.length);

        const isLocalOcr = LocalLLMService.isLocalModel(
          useSettingsStore.getState().aiModelOCR,
        );
        const targetWidth = isLocalOcr ? 720 : 1200;

        const optimizedUris = await Promise.all(
          uris.map(async (uri) => {
            const manipulated = await ImageManipulator.manipulateAsync(
              uri,
              [{ resize: { width: targetWidth } }],
              { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
            );
            return manipulated.uri;
          }),
        );

        const categoryNames = categories.map((c) => c.name);
        const extracted = await OCRService.scanBankTransferImages(
          optimizedUris,
          categoryNames,
        );

        if (!extracted || extracted.length === 0) {
          showErrorDialog(t("transactions.batch_scan_empty"));
          return;
        }

        const mappedItems: BatchItem[] = await Promise.all(
          extracted.map(async (ext) => {
            let matchedCategoryId = "";

            if (ext.categoryName) {
              const targetName = ext.categoryName.toLowerCase();
              const found = categories.find(
                (c) =>
                  c.type === ext.type &&
                  c.name.toLowerCase() === targetName,
              );
              if (found) matchedCategoryId = found.id;
            }

            if (!matchedCategoryId && ext.note) {
              const suggested = await SmartCategorization.suggestCategory(
                ext.note,
              );
              if (suggested) matchedCategoryId = suggested;
            }

            return {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              type: ext.type,
              amount: String(ext.amount),
              categoryId: matchedCategoryId,
              accountId: defaultAccountId,
              date: ext.date,
              note: ext.note,
              includeInReport: true,
            };
          }),
        );

        setItems((prev) => {
          const allBlank = prev.every(
            (i) => !i.amount.trim() && !i.categoryId && !i.note.trim(),
          );
          return allBlank ? mappedItems : [...prev, ...mappedItems];
        });

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        showToast(
          t("transactions.batch_scan_success", { count: mappedItems.length }),
        );
      } catch (error) {
        console.error("Batch image scan error:", error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        showErrorDialog(t("transactions.batch_scan_error"));
      } finally {
        setIsScanningImages(false);
        setScanningCount(0);
      }
    },
    [categories, defaultAccountId, showErrorDialog, showToast, t],
  );

  const handlePickImages = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.85,
      });

      if (!result.canceled && result.assets.length > 0) {
        await processScannedUris(result.assets.map((a) => a.uri));
      }
    } catch (error) {
      console.error("Pick images error:", error);
    }
  }, [processScannedUris]);

  const handleTakePhoto = useCallback(async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        showErrorDialog(t("ocr.camera_permission_title"));
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });

      if (!result.canceled && result.assets.length > 0) {
        await processScannedUris(result.assets.map((a) => a.uri));
      }
    } catch (error) {
      console.error("Take photo error:", error);
    }
  }, [processScannedUris, showErrorDialog, t]);

  useEffect(() => {
    if (scanTrigger !== lastScanTriggerRef.current) {
      lastScanTriggerRef.current = scanTrigger;
      handlePickImages();
    }
  }, [scanTrigger, handlePickImages]);

  const { validItemsCount, totalExpense, totalIncome } = useMemo(() => {
    let count = 0;
    let expense = 0;
    let income = 0;

    for (const item of items) {
      const amt = Number(item.amount);
      if (amt > 0 && item.categoryId && item.accountId) {
        count += 1;
        if (item.type === "expense") expense += amt;
        else income += amt;
      }
    }

    return {
      validItemsCount: count,
      totalExpense: expense,
      totalIncome: income,
    };
  }, [items]);

  const formatDateDisplay = (isoDate: string) => {
    const dateObj = new Date(isoDate);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let dateStr = "";
    if (dateObj.toDateString() === today.toDateString()) {
      dateStr = t("transactions.today", "Hôm nay");
    } else if (dateObj.toDateString() === yesterday.toDateString()) {
      dateStr = t("transactions.yesterday", "Hôm qua");
    } else {
      dateStr = format(dateObj, "dd/MM/yyyy");
    }
    return `${dateStr}, ${format(dateObj, "HH:mm")}`;
  };

  const activeDateItem = useMemo(
    () => items.find((i) => i.id === activeDateItemId) || null,
    [items, activeDateItemId],
  );

  const handleSaveAll = async () => {
    // Check non-empty rows (ignore rows where user hasn't entered amount, category, or note)
    const nonEmptyEntries = items
      .map((item, idx) => ({ item, idx }))
      .filter(
        ({ item }) =>
          item.amount.trim() !== "" ||
          item.categoryId !== "" ||
          item.note.trim() !== "",
      );

    if (nonEmptyEntries.length === 0) {
      showErrorDialog(t("transactions.batch_error_empty"));
      return;
    }

    for (const { item, idx } of nonEmptyEntries) {
      const amt = Number(item.amount);
      if (isNaN(amt) || amt <= 0 || !item.categoryId) {
        showErrorDialog(
          t("transactions.batch_error_incomplete", { index: idx + 1 }),
        );
        return;
      }
      if (!item.accountId) {
        showErrorDialog(t("transactions.error_no_account"));
        return;
      }
    }

    try {
      setIsLoading(true);
      const payload = nonEmptyEntries.map(({ item }) => ({
        type: item.type,
        amount: Number(item.amount),
        accountId: item.accountId,
        categoryId: item.categoryId,
        note: item.note.trim(),
        date: item.date,
        excludeFromReport: !item.includeInReport,
      }));

      await addTransactionsBatch(payload);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const toastState = useToastStore.getState();
      if (!(toastState.isVisible && toastState.type === "error")) {
        showToast(t("transactions.batch_success", { count: payload.length }));
      }
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      showErrorDialog(t("transactions.error_save_transaction"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="px-6 pb-8">
      {/* Bank Transfer Screenshot Scanner Card */}
      <GlassCard
        intensity={isLight ? 85 : 25}
        borderRadius={22}
        className="p-4 mb-5"
      >
        <View className="flex-row items-center gap-3 mb-2.5">
          <View className="w-9 h-9 rounded-xl bg-blue-500/15 items-center justify-center">
            <Scan size={18} color="#3B82F6" />
          </View>
          <View className="flex-1">
            <Text className={`${textColor} text-[13px] font-black`}>
              {t("transactions.batch_scan_title")}
            </Text>
            <Text className={`${subTextColor} text-[11px] leading-4 mt-0.5`}>
              {t("transactions.batch_scan_hint")}
            </Text>
          </View>
        </View>

        {isScanningImages ? (
          <View className="py-3 rounded-2xl bg-blue-500/10 flex-row items-center justify-center gap-2.5 mt-1">
            <ActivityIndicator size="small" color="#3B82F6" />
            <Text className="text-blue-500 text-[12px] font-bold">
              {t("transactions.batch_scan_processing", {
                count: scanningCount,
              })}
            </Text>
          </View>
        ) : (
          <View className="flex-row gap-2.5 mt-1">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handlePickImages}
              className="flex-1 py-2.5 rounded-2xl bg-blue-500 flex-row items-center justify-center gap-2"
            >
              <ImageIcon size={15} color="#FFFFFF" />
              <Text className="text-white text-[12px] font-black">
                {t("transactions.batch_scan_gallery")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleTakePhoto}
              className={`px-4 py-2.5 rounded-2xl border flex-row items-center justify-center gap-1.5 ${
                isLight
                  ? "border-black/10 bg-black/5"
                  : "border-white/10 bg-white/10"
              }`}
            >
              <Camera size={15} color={iconColor} />
              <Text className={`${textColor} text-[12px] font-bold`}>
                {t("transactions.batch_scan_camera")}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </GlassCard>

      {/* Items Header */}
      <View className="flex-row items-center justify-between mb-3 px-1">
        <Text
          className={`${subTextColor} text-[11px] font-black uppercase tracking-[1.5px]`}
        >
          {t("transactions.batch_items_title")} ({items.length})
        </Text>
      </View>

      {/* Individual Expense Item Cards */}
      <View className="gap-4">
        {items.map((item, index) => {
          const filteredCategories = categories.filter(
            (c) => c.type === item.type,
          );
          const isExpense = item.type === "expense";

          return (
            <GlassCard
              key={item.id}
              intensity={isLight ? 85 : 25}
              borderRadius={22}
              className="p-4"
            >
              {/* Item Header: Index + Type Toggle + Delete */}
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center gap-2">
                  <View
                    className={`px-2.5 py-1 rounded-full ${
                      isLight ? "bg-black/5" : "bg-white/10"
                    }`}
                  >
                    <Text className={`${textColor} text-[11px] font-black`}>
                      {t("transactions.batch_item_label", { index: index + 1 })}
                    </Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      Haptics.selectionAsync();
                      const nextType = isExpense ? "income" : "expense";
                      updateItem(item.id, { type: nextType, categoryId: "" });
                    }}
                    className={`px-2.5 py-1 rounded-full flex-row items-center gap-1 border ${
                      isExpense
                        ? "border-red-500/30 bg-red-500/10"
                        : "border-emerald-500/30 bg-emerald-500/10"
                    }`}
                  >
                    {isExpense ? (
                      <TrendingDown size={11} color="#EF4444" />
                    ) : (
                      <TrendingUp size={11} color="#10B981" />
                    )}
                    <Text
                      className={`text-[10px] font-black uppercase ${
                        isExpense ? "text-red-500" : "text-emerald-500"
                      }`}
                    >
                      {t(`transactions.${item.type}`)}
                    </Text>
                  </TouchableOpacity>
                </View>

                {items.length > 1 && (
                  <TouchableOpacity
                    onPress={() => handleRemoveItem(item.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center"
                  >
                    <Trash2 size={14} color="#EF4444" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Amount Input */}
              <View
                className={`flex-row items-center justify-between pb-3 mb-3 border-b ${
                  isLight ? "border-slate-200/60" : "border-white/10"
                }`}
              >
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-[1.5px]`}
                >
                  {t("transactions.amount")}
                </Text>
                <View className="flex-row items-center">
                  <TextInput
                    className={`${textColor} text-xl font-black text-right mr-2`}
                    placeholder="0"
                    placeholderTextColor={
                      isLight ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.15)"
                    }
                    keyboardType="numeric"
                    value={formatCurrencyInput(item.amount)}
                    onChangeText={(text) =>
                      updateItem(item.id, { amount: text.replace(/\D/g, "") })
                    }
                    selectionColor={isExpense ? "#EF4444" : "#10B981"}
                    style={{ minWidth: 110 }}
                  />
                  <Text className="text-blue-500 text-[10px] font-black">
                    VND
                  </Text>
                </View>
              </View>

              {/* Category Chips */}
              <View className="mb-3">
                <Text className="text-slate-400 dark:text-slate-500 text-[11px] font-bold mb-2">
                  {t("transactions.category")}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 12 }}
                >
                  {filteredCategories.map((cat) => {
                    const isSelected = item.categoryId === cat.id;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        onPress={() => {
                          Haptics.selectionAsync();
                          updateItem(item.id, { categoryId: cat.id });
                        }}
                        className={`px-3 py-2 rounded-2xl border mr-2 flex-row items-center gap-1.5 ${
                          isSelected
                            ? "border-[#06B6D4] bg-[#06B6D4]/10"
                            : isLight
                              ? "border-black/10 bg-black/[0.02]"
                              : "border-white/10 bg-white/[0.03]"
                        }`}
                      >
                        {getIcon(
                          cat.icon || "HelpCircle",
                          14,
                          isSelected ? "#06B6D4" : cat.color || iconColor,
                        )}
                        <Text
                          className={`text-[11px] font-bold ${
                            isSelected ? "text-[#06B6D4]" : textColor
                          }`}
                        >
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Individual Account Chips */}
              <View className="mb-3">
                <Text className="text-slate-400 dark:text-slate-500 text-[11px] font-bold mb-2">
                  {t("transactions.account")}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 12 }}
                >
                  {consumerAccounts.map((acc) => {
                    const isSelected = item.accountId === acc.id;
                    return (
                      <TouchableOpacity
                        key={acc.id}
                        onPress={() => {
                          Haptics.selectionAsync();
                          updateItem(item.id, { accountId: acc.id });
                        }}
                        className={`px-3 py-2 rounded-2xl border mr-2 flex-row items-center gap-1.5 ${
                          isSelected
                            ? "border-purple-500 bg-purple-500/10"
                            : isLight
                              ? "border-black/10 bg-black/[0.02]"
                              : "border-white/10 bg-white/[0.03]"
                        }`}
                      >
                        {getIcon(
                          acc.icon,
                          13,
                          isSelected ? "#A855F7" : acc.color,
                        )}
                        <Text
                          className={`text-[11px] font-bold ${
                            isSelected ? "text-purple-500" : textColor
                          }`}
                        >
                          {acc.name}
                        </Text>
                        {acc.walletId &&
                          acc.ownerId &&
                          acc.ownerId !== user?.uid && (
                            <Users size={10} color="#60A5FA" />
                          )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Individual Date Row */}
              <View className="mb-3">
                <TouchableOpacity
                  activeOpacity={0.7}
                  className={`py-2.5 px-3.5 rounded-2xl border flex-row justify-between items-center ${
                    isLight
                      ? "border-black/10 bg-black/[0.03]"
                      : "border-white/10 bg-white/[0.04]"
                  }`}
                  onPress={() => setActiveDateItemId(item.id)}
                >
                  <View className="flex-row items-center gap-2">
                    <CalendarIcon size={14} color="#06B6D4" />
                    <Text className={`${textColor} text-[12px] font-bold`}>
                      {formatDateDisplay(item.date)}
                    </Text>
                  </View>
                  <ChevronRight
                    size={15}
                    color={isLight ? "#94A3B8" : "#475569"}
                  />
                </TouchableOpacity>
              </View>

              {/* Note Input */}
              <View
                className={`flex-row items-center px-3.5 py-2.5 rounded-2xl border mb-3 ${
                  isLight
                    ? "border-black/10 bg-black/[0.03]"
                    : "border-white/10 bg-white/[0.04]"
                }`}
              >
                <StickyNote
                  size={14}
                  color={isLight ? "#64748B" : "#94A3B8"}
                  style={{ marginRight: 8 }}
                />
                <TextInput
                  className={`${textColor} flex-1 text-[13px] font-medium p-0`}
                  placeholder={t("transactions.note_placeholder")}
                  placeholderTextColor={
                    isLight ? "rgba(15,23,42,0.35)" : "rgba(255,255,255,0.35)"
                  }
                  value={item.note}
                  onChangeText={(text) => updateItem(item.id, { note: text })}
                  onBlur={() => handleNoteBlur(item)}
                />
              </View>

              {/* Include in Report */}
              <View className="flex-row items-center justify-between pt-0.5">
                <View className="flex-row items-center gap-2 flex-1 pr-3">
                  <BarChart2 size={14} color="#06B6D4" />
                  <Text className={`${subTextColor} text-[11px] font-bold`}>
                    {t("transactions.include_in_report")}
                  </Text>
                </View>
                <Switch
                  value={item.includeInReport}
                  onValueChange={(val) =>
                    updateItem(item.id, { includeInReport: val })
                  }
                  trackColor={{ false: "#64748B", true: "#06B6D4" }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </GlassCard>
          );
        })}
      </View>

      {/* Add Another Item Button */}
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={handleAddItem}
        className={`mt-4 py-3.5 rounded-2xl border border-dashed flex-row items-center justify-center gap-2 ${
          isLight
            ? "border-slate-400/50 bg-white/40"
            : "border-white/20 bg-white/5"
        }`}
      >
        <Plus size={18} color="#06B6D4" strokeWidth={3} />
        <Text className="text-[#06B6D4] text-[13px] font-black uppercase tracking-[1px]">
          {t("transactions.batch_add_item")}
        </Text>
      </TouchableOpacity>

      {/* Summary & Save All */}
      <GlassCard
        intensity={isLight ? 90 : 30}
        borderRadius={24}
        className="p-5 mt-5"
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className={`${subTextColor} text-[12px] font-bold`}>
            {t("transactions.batch_total", { count: validItemsCount })}
          </Text>
          <View className="items-end">
            {totalExpense > 0 && (
              <Text className="text-red-500 text-lg font-black">
                -{formatCurrency(totalExpense)}
              </Text>
            )}
            {totalIncome > 0 && (
              <Text className="text-emerald-500 text-sm font-black">
                +{formatCurrency(totalIncome)}
              </Text>
            )}
            {totalExpense === 0 && totalIncome === 0 && (
              <Text className={`${textColor} text-lg font-black`}>
                {formatCurrency(0)}
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={handleSaveAll}
          className="shadow-xl shadow-red-500/20"
        >
          <View
            className="py-4 rounded-[22px] items-center justify-center flex-row gap-2"
            style={{
              backgroundColor: validItemsCount > 0 ? "#EF4444" : "#64748B",
            }}
          >
            <Text className="text-white text-base font-black uppercase tracking-[1.5px]">
              {t("transactions.batch_save_all", {
                count: validItemsCount || items.length,
              })}
            </Text>
            <View className="w-6 h-6 rounded-full bg-white/20 items-center justify-center">
              <Plus size={14} color="white" strokeWidth={4} />
            </View>
          </View>
        </TouchableOpacity>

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
      </GlassCard>

      <DatePicker
        visible={!!activeDateItem}
        value={activeDateItem ? new Date(activeDateItem.date) : new Date()}
        onClose={() => setActiveDateItemId(null)}
        onChange={(newDate) => {
          if (activeDateItemId) {
            updateItem(activeDateItemId, { date: newDate.toISOString() });
          }
        }}
        isLight={isLight}
        language={language}
        t={t}
      />

      <LoadingOverlay visible={isLoading} isLight={isLight} />

      <Dialog
        visible={errorDialog.visible}
        onClose={() => setErrorDialog((prev) => ({ ...prev, visible: false }))}
        onConfirm={() => setErrorDialog((prev) => ({ ...prev, visible: false }))}
        title={errorDialog.title}
        description={errorDialog.message}
        confirmLabel={t("common.close", "Đóng")}
        isDanger={true}
        hideCancel={true}
        icon={AlertCircle}
      />
    </View>
  );
};

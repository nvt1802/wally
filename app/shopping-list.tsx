import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useShoppingStore, ShoppingList } from "@/store/useShoppingStore";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { formatCurrency, formatCurrencyInput } from "@/utils/format";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { useRouter, Stack } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  Plus,
  ShoppingBag,
  Trash2,
  ChevronRight,
  ShoppingCart,
  Wallet,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export default function ShoppingListScreen() {
  const router = useRouter();
  const {
    lists,
    fetchLists,
    addList,
    deleteList,
    completeList,
    toggleItemBought,
    addItem,
    deleteItem,
  } = useShoppingStore();
  const { accounts, fetchAccounts } = useAccountStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { t } = useTranslation();
  const { appTheme } = useSettingsStore();
  const { showToast } = useToastStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [modalVisible, setModalVisible] = useState(false);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [selectedList, setSelectedList] = useState<ShoppingList | null>(null);
  const [completionData, setCompletionData] = useState({
    accountId: "",
    categoryId: "",
  });

  const [newList, setNewList] = useState({
    name: "",
  });

  const [newItem, setNewItem] = useState({
    name: "",
    estimatedPrice: "",
    quantity: "1",
  });
  const [itemModalVisible, setItemModalVisible] = useState(false);

  useEffect(() => {
    fetchLists();
    fetchAccounts();
    fetchCategories();
  }, [fetchLists, fetchAccounts, fetchCategories]);

  const handleAddList = async () => {
    if (!newList.name) {
      showToast(t("common.error_fill_info"), "error");
      return;
    }
    try {
      await addList(newList.name);
      setModalVisible(false);
      setNewList({ name: "" });
      showToast(t("common.success"));
    } catch (error) {
      console.error(error);
      showToast(t("common.error"), "error");
    }
  };

  const handleAddItem = async () => {
    if (!selectedList || !newItem.name) return;
    try {
      await addItem(selectedList.id, {
        name: newItem.name,
        estimatedPrice: parseFloat(newItem.estimatedPrice) || 0,
        quantity: parseFloat(newItem.quantity) || 1,
      });
      setNewItem({ name: "", estimatedPrice: "", quantity: "1" });
      setItemModalVisible(false);
      showToast(t("common.success"));
    } catch (error) {
      console.error(error);
      showToast(t("common.error"), "error");
    }
  };

  const handleCompleteList = async () => {
    if (
      !selectedList ||
      !completionData.accountId ||
      !completionData.categoryId
    ) {
      showToast(t("common.error_fill_info"), "error");
      return;
    }
    try {
      await completeList(
        selectedList.id,
        completionData.accountId,
        completionData.categoryId,
      );
      setCompleteModalVisible(false);
      setSelectedList(null);
      showToast(t("common.success"), "success");
    } catch (error) {
      console.error(error);
      showToast(t("common.error"), "error");
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 px-5 pt-[60px]">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity
            onPress={() => router.back()}
            className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
          >
            <ArrowLeft size={20} color={iconColor} />
          </TouchableOpacity>
          <Text className={`${textColor} text-xl font-black`}>
            {t("shopping.title", "Danh sách mua sắm")}
          </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setModalVisible(true);
            }}
            className="w-10 h-10 rounded-full bg-indigo-500 items-center justify-center"
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {lists.length === 0 ? (
            <View className="items-center justify-center py-20">
              <View className="w-20 h-20 rounded-full bg-indigo-500/10 items-center justify-center mb-4">
                <ShoppingBag size={40} color="#6366F1" opacity={0.5} />
              </View>
              <Text className={`${textColor} text-lg font-bold mb-2`}>
                {t("shopping.empty_title", "Chưa có danh sách nào")}
              </Text>
              <Text className={`${subTextColor} text-center px-10`}>
                {t(
                  "shopping.empty_desc",
                  "Lập danh sách mua sắm để quản lý chi tiêu tốt hơn.",
                )}
              </Text>
              <Button
                title={t("shopping.create_now", "Tạo ngay")}
                onPress={() => setModalVisible(true)}
                className="mt-6 px-8 bg-indigo-500"
              />
            </View>
          ) : (
            lists.map((list, index) => {
              const boughtCount = list.items?.filter((i) => i.isBought).length || 0;
              const totalCount = list.items?.length || 0;
              const progress = totalCount > 0 ? boughtCount / totalCount : 0;

              return (
                <Animated.View
                  key={list.id}
                  entering={FadeInDown.delay(index * 100)}
                >
                  <GlassCard
                    className="mb-4 p-0 overflow-hidden"
                    borderRadius={24}
                  >
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => {
                        setSelectedList(list);
                        // Open details or expand? For now let's just use a simple expansion/modal
                      }}
                      className="p-4"
                    >
                      <View className="flex-row items-center mb-3">
                        <View
                          className={`w-10 h-10 rounded-xl items-center justify-center mr-3 ${isLight ? "bg-indigo-100" : "bg-indigo-500/20"}`}
                        >
                          <ShoppingCart size={20} color="#6366F1" />
                        </View>
                        <View className="flex-1">
                          <Text className={`${textColor} text-base font-bold`}>
                            {list.name}
                          </Text>
                          <Text className={`${subTextColor} text-[10px] uppercase tracking-widest`}>
                            {list.status === "completed"
                              ? t("shopping.completed", "Đã mua")
                              : `${boughtCount}/${totalCount} món đồ`}
                          </Text>
                        </View>
                        {list.status === "active" && (
                          <TouchableOpacity 
                            onPress={() => {
                                setSelectedList(list);
                                setItemModalVisible(true);
                            }}
                            className="bg-indigo-500/10 px-3 py-1.5 rounded-lg"
                          >
                            <Text className="text-indigo-500 text-[10px] font-black uppercase">
                              + Món đồ
                            </Text>
                          </TouchableOpacity>
                        )}
                        {list.status === "completed" && (
                           <CheckCircle2 size={20} color="#4ADE80" />
                        )}
                      </View>

                      {/* Items Preview */}
                      {list.items && list.items.length > 0 && (
                        <View className="mb-4">
                          {list.items.slice(0, 3).map((item) => (
                            <TouchableOpacity
                              key={item.id}
                              onPress={() => toggleItemBought(item.id)}
                              className="flex-row items-center py-1"
                            >
                              <View className={`w-4 h-4 rounded border ${item.isBought ? "bg-green-500 border-green-500" : "border-slate-400"} items-center justify-center mr-2`}>
                                {item.isBought && <CheckCircle2 size={10} color="white" />}
                              </View>
                              <Text className={`${textColor} text-xs flex-1 ${item.isBought ? "line-through opacity-50" : ""}`}>
                                {item.name} {item.quantity > 1 ? `(x${item.quantity})` : ""}
                              </Text>
                              <Text className={`${subTextColor} text-[10px]`}>
                                {formatCurrency(item.estimatedPrice * item.quantity)}
                              </Text>
                            </TouchableOpacity>
                          ))}
                          {list.items.length > 3 && (
                            <Text className={`${subTextColor} text-[10px] italic mt-1`}>
                              ...và {list.items.length - 3} món khác
                            </Text>
                          )}
                        </View>
                      )}

                      {/* Summary & Progress */}
                      <View className="flex-row justify-between items-center mt-2">
                        <View className="flex-1 mr-4">
                           <View className="flex-row justify-between mb-1">
                                <Text className={`${subTextColor} text-[9px] font-bold uppercase`}>Tiến độ</Text>
                                <Text className={`${textColor} text-[9px] font-black`}>{Math.round(progress * 100)}%</Text>
                           </View>
                           <View className={`h-1.5 w-full rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} overflow-hidden`}>
                                <View 
                                    className="h-full bg-indigo-500 rounded-full"
                                    style={{ width: `${progress * 100}%` }}
                                />
                           </View>
                        </View>
                        <View className="items-end">
                          <Text className={`${subTextColor} text-[9px] font-bold uppercase`}>Dự kiến</Text>
                          <Text className={`${textColor} text-sm font-black`}>
                            {formatCurrency(list.totalEstimatedAmount)}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>

                    <View className="flex-row border-t border-white/5">
                      {list.status === "active" && (
                        <TouchableOpacity
                          className="flex-1 py-3 items-center flex-row justify-center"
                          onPress={() => {
                            setSelectedList(list);
                            setCompleteModalVisible(true);
                          }}
                        >
                          <CheckCircle2 size={14} color="#6366F1" style={{ marginRight: 6 }} />
                          <Text className="text-indigo-500 text-xs font-bold uppercase tracking-widest">
                            {t("shopping.complete", "Hoàn thành")}
                          </Text>
                        </TouchableOpacity>
                      )}
                      <View className="w-[1px] bg-white/5" />
                      <TouchableOpacity
                        className="flex-1 py-3 items-center flex-row justify-center"
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                          deleteList(list.id);
                        }}
                      >
                        <Trash2 size={14} color="#EF4444" style={{ marginRight: 6, opacity: 0.5 }} />
                        <Text className="text-red-400/50 text-xs font-bold uppercase tracking-widest">
                          {t("common.delete")}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </GlassCard>
                </Animated.View>
              );
            })
          )}
        </ScrollView>
      </View>

      {/* Add List Modal */}
      <BottomSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={t("shopping.new_list", "Danh sách mới")}
      >
        <View className="p-4">
          <View className="mb-6">
            <Text className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}>
              {t("shopping.list_name", "Tên danh sách")}
            </Text>
            <TextInput
              className={`${textColor} text-lg font-bold py-3 border-b border-black/10`}
              placeholder={t("shopping.list_name_placeholder", "VD: Đi siêu thị, Mua đồ Tết...")}
              placeholderTextColor={isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"}
              value={newList.name}
              onChangeText={(text) => setNewList({ ...newList, name: text })}
            />
          </View>
          <Button title={t("common.create")} onPress={handleAddList} className="mb-10 bg-indigo-500" />
        </View>
      </BottomSheet>

      {/* Add Item Modal */}
      <BottomSheet
        visible={itemModalVisible}
        onClose={() => setItemModalVisible(false)}
        title={t("shopping.add_item", "Thêm món đồ")}
      >
        <View className="p-4">
          <View className="mb-4">
            <Text className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}>Tên món đồ</Text>
            <TextInput
              className={`${textColor} text-base font-bold py-2 border-b border-black/10`}
              placeholder="VD: Gạo, Sữa, Trứng..."
              placeholderTextColor={isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"}
              value={newItem.name}
              onChangeText={(text) => setNewItem({ ...newItem, name: text })}
            />
          </View>
          <View className="flex-row gap-4 mb-6">
            <View className="flex-1">
              <Text className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}>Giá ước tính</Text>
              <TextInput
                className={`${textColor} text-base font-bold py-2 border-b border-black/10`}
                placeholder="0"
                keyboardType="numeric"
                value={formatCurrencyInput(newItem.estimatedPrice)}
                onChangeText={(text) => setNewItem({ ...newItem, estimatedPrice: text.replace(/[^0-9]/g, "") })}
              />
            </View>
            <View className="w-24">
              <Text className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}>Số lượng</Text>
              <TextInput
                className={`${textColor} text-base font-bold py-2 border-b border-black/10`}
                placeholder="1"
                keyboardType="numeric"
                value={newItem.quantity}
                onChangeText={(text) => setNewItem({ ...newItem, quantity: text })}
              />
            </View>
          </View>
          <Button title={t("common.add")} onPress={handleAddItem} className="mb-10 bg-indigo-500" />
        </View>
      </BottomSheet>

      {/* Complete List Modal */}
      <BottomSheet
        visible={completeModalVisible}
        onClose={() => setCompleteModalVisible(false)}
        title={t("shopping.complete_title", "Hoàn thành mua sắm")}
      >
        <View className="p-4">
          <Text className={`${subTextColor} text-xs mb-6`}>
            Chọn tài khoản và danh mục để tạo giao dịch chi tiêu từ các món đồ đã chọn.
          </Text>
          
          <View className="mb-6">
            <Text className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}>Tài khoản thanh toán</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
              {accounts.map((acc) => (
                <TouchableOpacity
                  key={acc.id}
                  onPress={() => setCompletionData({ ...completionData, accountId: acc.id })}
                  className={`mr-3 px-4 py-3 rounded-2xl border ${completionData.accountId === acc.id ? "bg-indigo-500 border-indigo-500" : isLight ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10"}`}
                >
                  <Text className={`font-bold ${completionData.accountId === acc.id ? "text-white" : textColor}`}>{acc.name}</Text>
                  <Text className={`text-[10px] ${completionData.accountId === acc.id ? "text-white/70" : subTextColor}`}>{formatCurrency(acc.currentBalance)}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View className="mb-8">
            <Text className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}>Danh mục chi tiêu</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
              {categories.filter(c => c.type === 'expense').map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCompletionData({ ...completionData, categoryId: cat.id })}
                  className={`mr-3 px-4 py-3 rounded-2xl border ${completionData.categoryId === cat.id ? "bg-indigo-500 border-indigo-500" : isLight ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10"}`}
                >
                  <Text className={`font-bold ${completionData.categoryId === cat.id ? "text-white" : textColor}`}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View className="items-center mb-8">
            <Text className={`${subTextColor} text-[10px] font-bold uppercase mb-1`}>Tổng cộng</Text>
            <Text className={`${textColor} text-3xl font-black`}>
                {formatCurrency(selectedList?.items?.filter(i => i.isBought).reduce((sum, i) => sum + (i.estimatedPrice * i.quantity), 0) || 0)}
            </Text>
          </View>

          <Button title={t("shopping.confirm_complete", "Xác nhận & Tạo giao dịch")} onPress={handleCompleteList} className="mb-10 bg-indigo-500" />
        </View>
      </BottomSheet>
    </ImageBackground>
  );
}

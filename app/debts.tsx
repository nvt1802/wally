import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAccountStore } from "@/store/useAccountStore";
import { Debt, useDebtStore } from "@/store/useDebtStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { formatCurrency, formatCurrencyInput } from "@/utils/format";
import { getAppBackground, isLightTheme } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { Stack, useRouter } from "expo-router";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  HandCoins,
  MessageSquare,
  Plus,
  Trash2,
  User,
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

export default function DebtScreen() {
  const router = useRouter();
  const { debts, fetchDebts, addDebt, deleteDebt, markAsPaid } = useDebtStore();
  const { accounts, fetchAccounts } = useAccountStore();
  const { t } = useTranslation();
  const { appTheme } = useSettingsStore();
  const { showToast } = useToastStore();

  const isLight = isLightTheme(appTheme);
  const textColor = isLight ? "text-slate-900" : "text-white";
  const subTextColor = isLight ? "text-slate-500" : "text-slate-400";
  const iconColor = isLight ? "#0F172A" : "#FFFFFF";

  const [activeTab, setActiveTab] = useState<"loan" | "debt">("loan"); // loan: Họ nợ tôi, debt: Tôi nợ họ
  const [modalVisible, setModalVisible] = useState(false);
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [payAccountId, setPayAccountId] = useState("");

  const [newDebt, setNewDebt] = useState({
    type: "loan" as "loan" | "debt",
    contactName: "",
    contactPhone: "",
    amount: "",
    description: "",
    dueDate: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchDebts();
    fetchAccounts();
  }, [fetchDebts, fetchAccounts]);

  const handleAddDebt = async () => {
    if (!newDebt.contactName || !newDebt.amount) {
      showToast(t("common.error_fill_info"), "error");
      return;
    }
    try {
      await addDebt({
        type: newDebt.type,
        contactName: newDebt.contactName,
        contactPhone: newDebt.contactPhone,
        amount: parseFloat(newDebt.amount),
        description: newDebt.description,
        dueDate: newDebt.dueDate,
      });
      setModalVisible(false);
      setNewDebt({
        type: "loan",
        contactName: "",
        contactPhone: "",
        amount: "",
        description: "",
        dueDate: new Date().toISOString().split("T")[0],
      });
      showToast(t("common.success"));
    } catch (error) {
      console.error(error);
      showToast(t("common.error"), "error");
    }
  };

  const handleMarkAsPaid = async () => {
    if (!selectedDebt) return;
    try {
      await markAsPaid(selectedDebt.id, payAccountId || undefined);
      setPayModalVisible(false);
      setPayAccountId("");
      setSelectedDebt(null);
      showToast(t("common.success"), "success");
    } catch (error) {
      console.error(error);
      showToast(t("common.error"), "error");
    }
  };

  const handleRemind = (debt: Debt) => {
    const message = `Chào ${debt.contactName}, mình nhắc nhẹ khoản ${debt.type === "loan" ? "nợ" : "mượn"} ${formatCurrency(debt.amount)}${debt.description ? ` cho "${debt.description}"` : ""}. Khi nào tiện bạn gửi mình nhé. Cảm ơn bạn!`;
    const url = `sms:${debt.contactPhone}?body=${encodeURIComponent(message)}`;
    Linking.openURL(url).catch(() => {
      showToast("Không thể mở ứng dụng tin nhắn", "error");
    });
  };

  const filteredDebts = debts.filter((d) => d.type === activeTab);
  const pendingDebts = filteredDebts.filter((d) => d.status === "pending");
  const paidDebts = filteredDebts.filter((d) => d.status === "paid");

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
            {t("debts.title", "Ghi nợ & Cho vay")}
          </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setModalVisible(true);
            }}
            className="w-10 h-10 rounded-full bg-emerald-500 items-center justify-center"
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Custom Tabs */}
        <View
          className={`flex-row p-1.5 rounded-2xl mb-6 ${isLight ? "bg-black/5" : "bg-white/5"}`}
        >
          <TouchableOpacity
            onPress={() => setActiveTab("loan")}
            className={`flex-1 py-3 rounded-xl items-center ${activeTab === "loan" ? "bg-emerald-500" : ""}`}
          >
            <Text
              className={`font-black uppercase tracking-widest text-[10px] ${activeTab === "loan" ? "text-white" : subTextColor}`}
            >
              {t("debts.loans", "Họ nợ tôi")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab("debt")}
            className={`flex-1 py-3 rounded-xl items-center ${activeTab === "debt" ? "bg-rose-500" : ""}`}
          >
            <Text
              className={`font-black uppercase tracking-widest text-[10px] ${activeTab === "debt" ? "text-white" : subTextColor}`}
            >
              {t("debts.debts", "Tôi nợ họ")}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {pendingDebts.length > 0 && (
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px] mb-4 ml-2`}
            >
              {t("debts.pending_payment")}
            </Text>
          )}

          {pendingDebts.map((debt, index) => (
            <Animated.View
              key={debt.id}
              entering={FadeInDown.delay(index * 100)}
            >
              <GlassCard className="mb-4 p-4" borderRadius={24}>
                <View className="flex-row items-center mb-4">
                  <View
                    className={`w-12 h-12 rounded-2xl items-center justify-center mr-4 ${activeTab === "loan" ? "bg-emerald-500/10" : "bg-rose-500/10"}`}
                  >
                    <User
                      size={24}
                      color={activeTab === "loan" ? "#10B981" : "#F43F5E"}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className={`${textColor} text-lg font-bold`}>
                      {debt.contactName}
                    </Text>
                    <Text className={`${subTextColor} text-xs`}>
                      {debt.description || t("debts.no_note")}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text
                      className={`${activeTab === "loan" ? "text-emerald-500" : "text-rose-500"} text-lg font-black`}
                    >
                      {activeTab === "loan" ? "+" : "-"}
                      {formatCurrency(debt.amount)}
                    </Text>
                    {debt.dueDate && (
                      <View className="flex-row items-center mt-1">
                        <Calendar
                          size={10}
                          color={isLight ? "#64748b" : "#94a3b8"}
                          style={{ marginRight: 4 }}
                        />
                        <Text className={`${subTextColor} text-[10px]`}>
                          {debt.dueDate}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedDebt(debt);
                      setPayModalVisible(true);
                    }}
                    className={`flex-1 py-3 rounded-xl items-center flex-row justify-center ${isLight ? "bg-black/5" : "bg-white/5"}`}
                  >
                    <CheckCircle2
                      size={14}
                      color={isLight ? "#334155" : "#cbd5e1"}
                      style={{ marginRight: 8 }}
                    />
                    <Text
                      className={`${textColor} text-[10px] font-black uppercase tracking-widest`}
                    >
                      {t("debts.paid_button")}
                    </Text>
                  </TouchableOpacity>

                  {debt.contactPhone && activeTab === "loan" && (
                    <TouchableOpacity
                      onPress={() => handleRemind(debt)}
                      className="bg-indigo-500/10 px-4 py-3 rounded-xl items-center justify-center"
                    >
                      <MessageSquare size={16} color="#6366F1" />
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    onPress={() => deleteDebt(debt.id)}
                    className="bg-rose-500/10 px-4 py-3 rounded-xl items-center justify-center"
                  >
                    <Trash2 size={16} color="#F43F5E" opacity={0.5} />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            </Animated.View>
          ))}

          {paidDebts.length > 0 && (
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px] mt-6 mb-4 ml-2`}
            >
              {t("debts.paid_history")}
            </Text>
          )}

          {paidDebts.map((debt, index) => (
            <View key={debt.id} className="opacity-50 mb-3 px-2">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <CheckCircle2
                    size={14}
                    color="#4ADE80"
                    style={{ marginRight: 8 }}
                  />
                  <Text className={`${textColor} font-bold`}>
                    {debt.contactName}
                  </Text>
                </View>
                <Text className={`${subTextColor} line-through`}>
                  {formatCurrency(debt.amount)}
                </Text>
              </View>
            </View>
          ))}

          {pendingDebts.length === 0 && (
            <View className="items-center justify-center py-20">
              <View className="w-20 h-20 rounded-full bg-emerald-500/10 items-center justify-center mb-4">
                <HandCoins size={40} color="#10B981" opacity={0.5} />
              </View>
              <Text className={`${textColor} text-lg font-bold mb-2`}>
                {t("debts.empty_awesome")}
              </Text>
              <Text className={`${subTextColor} text-center px-10`}>
                {activeTab === "loan"
                  ? t("debts.empty_desc_loan")
                  : t("debts.empty_desc_debt")}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Add Debt Modal */}
      <BottomSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={t("debts.new_record", "Ghi chép nợ mới")}
      >
        <View className="p-4">
          <View
            className={`flex-row p-1 rounded-xl mb-6 ${isLight ? "bg-black/5" : "bg-white/5"}`}
          >
            <TouchableOpacity
              onPress={() => setNewDebt({ ...newDebt, type: "loan" })}
              className={`flex-1 py-2 rounded-lg items-center ${newDebt.type === "loan" ? "bg-emerald-500" : ""}`}
            >
              <Text
                className={`text-[10px] font-black uppercase ${newDebt.type === "loan" ? "text-white" : subTextColor}`}
              >
                {t("debts.loan_type")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setNewDebt({ ...newDebt, type: "debt" })}
              className={`flex-1 py-2 rounded-lg items-center ${newDebt.type === "debt" ? "bg-rose-500" : ""}`}
            >
              <Text
                className={`text-[10px] font-black uppercase ${newDebt.type === "debt" ? "text-white" : subTextColor}`}
              >
                {t("debts.debt_type")}
              </Text>
            </TouchableOpacity>
          </View>

          <View className="mb-4">
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}
            >
              {t("debts.contact_placeholder")}
            </Text>
            <TextInput
              className={`${textColor} text-base font-bold py-2 border-b border-black/10`}
              placeholder={t("debts.name_placeholder")}
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              value={newDebt.contactName}
              onChangeText={(text) =>
                setNewDebt({ ...newDebt, contactName: text })
              }
            />
          </View>

          <View className="mb-4">
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}
            >
              {t("debts.phone_label")}
            </Text>
            <TextInput
              className={`${textColor} text-base font-bold py-2 border-b border-black/10`}
              placeholder="09xx..."
              keyboardType="phone-pad"
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              value={newDebt.contactPhone}
              onChangeText={(text) =>
                setNewDebt({ ...newDebt, contactPhone: text })
              }
            />
          </View>

          <View className="mb-4">
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}
            >
              {t("debts.amount_label")}
            </Text>
            <TextInput
              className={`${textColor} text-2xl font-black py-2 border-b border-black/10`}
              placeholder="0 ₫"
              keyboardType="numeric"
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              value={formatCurrencyInput(newDebt.amount)}
              onChangeText={(text) =>
                setNewDebt({ ...newDebt, amount: text.replace(/[^0-9]/g, "") })
              }
            />
          </View>

          <View className="mb-6">
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-2`}
            >
              {t("debts.due_date_label")}
            </Text>
            <TextInput
              className={`${textColor} text-base font-bold py-2 border-b border-black/10`}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
              }
              value={newDebt.dueDate}
              onChangeText={(text) => setNewDebt({ ...newDebt, dueDate: text })}
            />
          </View>

          <Button
            title={t("common.save")}
            onPress={handleAddDebt}
            className={`mb-10 ${newDebt.type === "loan" ? "bg-emerald-500" : "bg-rose-500"}`}
          />
        </View>
      </BottomSheet>

      {/* Mark As Paid Modal */}
      <BottomSheet
        visible={payModalVisible}
        onClose={() => setPayModalVisible(false)}
        title={t("debts.confirm_pay_title")}
      >
        <View className="p-4">
          <View className="items-center mb-6">
            <AlertCircle
              size={40}
              color="#6366F1"
              style={{ marginBottom: 16, opacity: 0.5 }}
            />
            <Text className={`${textColor} text-center font-bold px-4`}>
              {selectedDebt?.type === "loan"
                ? t("debts.confirm_pay_desc_loan")
                : t("debts.confirm_pay_desc_debt")}
            </Text>
          </View>

          <Text
            className={`${subTextColor} text-xs font-bold uppercase tracking-widest mb-4`}
          >
            {t("debts.select_account")}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row mb-8"
          >
            <TouchableOpacity
              onPress={() => setPayAccountId("")}
              className={`mr-3 px-6 py-4 rounded-2xl border ${payAccountId === "" ? "bg-slate-500 border-slate-500" : isLight ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10"}`}
            >
              <Text
                className={`font-black uppercase tracking-widest text-[10px] ${payAccountId === "" ? "text-white" : subTextColor}`}
              >
                {t("debts.mark_only")}
              </Text>
            </TouchableOpacity>
            {accounts.map((acc) => (
              <TouchableOpacity
                key={acc.id}
                onPress={() => setPayAccountId(acc.id)}
                className={`mr-3 px-6 py-4 rounded-2xl border ${payAccountId === acc.id ? "bg-indigo-500 border-indigo-500" : isLight ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10"}`}
              >
                <Text
                  className={`font-bold ${payAccountId === acc.id ? "text-white" : textColor}`}
                >
                  {acc.name}
                </Text>
                <Text
                  className={`text-[10px] ${payAccountId === acc.id ? "text-white/70" : subTextColor}`}
                >
                  {formatCurrency(acc.currentBalance)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Button
            title={t("common.confirm")}
            onPress={handleMarkAsPaid}
            className="mb-10 bg-indigo-500"
          />
        </View>
      </BottomSheet>
    </ImageBackground>
  );
}

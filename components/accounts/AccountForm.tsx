import { Button } from "@/components/ui/Button";
import { Account } from "@/types";
import { formatCurrency, formatCurrencyInput } from "@/utils/format";
import {
  BANK_ICON_PRESETS,
  EWALLET_ICON_PRESETS,
  getIcon,
} from "@/utils/icons";
import { useThemeColors } from "@/utils/theme";
import { useAchievementStore } from "@/store/useAchievementStore";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  Calendar as CalendarIcon,
  Check,
  Lock,
  Trash2,
} from "lucide-react-native";
import React, { useState } from "react";
import { Controller, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface AccountFormProps {
  form: UseFormReturn<any>;
  editingAccount: Account | null;
  onDelete: () => void;
  onSubmit: (data: any) => void;
  onFormError: (errors: any) => void;
  accounts: Account[];
  modalScrollViewRef: React.RefObject<ScrollView | null>;
  onSettle?: () => void;
}

export const AccountForm: React.FC<AccountFormProps> = ({
  form,
  editingAccount,
  onDelete,
  onSubmit,
  onFormError,
  accounts,
  modalScrollViewRef,
  onSettle,
}) => {
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = form;
  const { t, i18n } = useTranslation();
  const { textColor, subTextColor, isLight } = useThemeColors();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const progress = useAchievementStore((state) => state.progress);

  const selectedType = watch("type");
  const assetUnit = watch("assetUnit") || "đơn vị";
  const assetQuantity = watch("assetQuantity");
  const assetPurchasePrice = watch("assetPurchasePrice");

  return (
    <View>
      <View className="mb-6">
        <Text className={`${subTextColor} text-xs mb-2`}>
          {selectedType === "savings"
            ? t("accounts.savings_name")
            : t("accounts.account_name")}
        </Text>
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className={`${textColor} text-lg font-bold py-3 border-b border-black/10`}
              placeholder={
                selectedType === "savings"
                  ? t("accounts.placeholder_savings_name")
                  : t("accounts.placeholder_account_name")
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
            {t("accounts.account_type")}
          </Text>
          <Controller
            control={control}
            name="type"
            render={({ field: { onChange, value } }) => (
              <View className="flex-row flex-wrap gap-2">
                {[
                  {
                    id: "cash",
                    label: t("accounts.type_cash"),
                    icon: "Wallet",
                  },
                  {
                    id: "bank",
                    label: t("accounts.type_bank"),
                    icon: "Landmark",
                  },
                  {
                    id: "e-wallet",
                    label: t("accounts.type_e-wallet"),
                    icon: "Coins",
                  },
                  {
                    id: "investment",
                    label: t("accounts.type_investment"),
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

      {(selectedType === "bank" || selectedType === "e-wallet") && (
        <View className="mb-6">
          <Text className={`${subTextColor} text-xs mb-3`}>
            {selectedType === "bank"
              ? t("accounts.choose_bank_icon")
              : t("accounts.choose_wallet_icon")}
          </Text>
          <Controller
            control={control}
            name="icon"
            render={({ field: { onChange, value } }) => {
              const defaultIcon =
                selectedType === "bank" ? "Landmark" : "Coins";
              const presets =
                selectedType === "bank"
                  ? BANK_ICON_PRESETS
                  : EWALLET_ICON_PRESETS;
              const selectedColor = watch("color") || "#5B7FFF";

              return (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 16 }}
                  className="flex-row"
                >
                  {/* Default Type Icon */}
                  <TouchableOpacity
                    onPress={() => onChange(defaultIcon)}
                    className={`items-center mr-3 px-3 py-2.5 rounded-2xl border ${
                      value === defaultIcon
                        ? "border-blue-400 bg-blue-400/10"
                        : isLight
                          ? "border-black/10 bg-black/5"
                          : "border-white/10 bg-white/5"
                    }`}
                    style={{ minWidth: 68 }}
                  >
                    <View className="w-8 h-8 items-center justify-center mb-1">
                      {getIcon(defaultIcon, 24, selectedColor)}
                    </View>
                    <Text
                      numberOfLines={1}
                      className={`text-[10px] font-bold ${
                        value === defaultIcon ? "text-blue-400" : subTextColor
                      }`}
                    >
                      {t("accounts.default_icon")}
                    </Text>
                  </TouchableOpacity>

                  {/* Bank / E-Wallet Brand Presets */}
                  {presets.map((preset) => {
                    const isSelected = value === preset.id;
                    return (
                      <TouchableOpacity
                        key={preset.id}
                        onPress={() => {
                          onChange(preset.id);
                          setValue("color", preset.color);
                        }}
                        className={`items-center mr-3 px-3 py-2.5 rounded-2xl border ${
                          isSelected
                            ? "border-blue-400 bg-blue-400/10"
                            : isLight
                              ? "border-black/10 bg-black/5"
                              : "border-white/10 bg-white/5"
                        }`}
                        style={{ minWidth: 68 }}
                      >
                        <View className="w-8 h-8 items-center justify-center mb-1">
                          {getIcon(preset.id, 28, preset.color)}
                        </View>
                        <Text
                          numberOfLines={1}
                          className={`text-[10px] font-bold ${
                            isSelected ? "text-blue-400" : textColor
                          }`}
                        >
                          {preset.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              );
            }}
          />
        </View>
      )}

      {/* Color Picker Section */}
      <View className="mb-6">
        <Text className={`${subTextColor} text-xs mb-3`}>
          {t("accounts.choose_color", "Chọn màu sắc")}
        </Text>
        <Controller
          control={control}
          name="color"
          render={({ field: { onChange, value } }) => {
            const BASIC_COLORS = [
              "#5B7FFF",
              "#4ADE80",
              "#F87171",
              "#FB923C",
              "#A78BFA",
              "#F472B6",
            ];
            const PREMIUM_COLORS = [
              "#10B981",
              "#6366F1",
              "#F59E0B",
              "#EC4899",
              "#8B5CF6",
              "#06B6D4",
            ];
            const isPremiumLocked = (progress?.level || 1) < 5;

            return (
              <View>
                <View className="flex-row flex-wrap gap-3 mb-4">
                  {BASIC_COLORS.map((c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => onChange(c)}
                      className={`w-10 h-10 rounded-full border-2 ${value === c ? "border-blue-500" : "border-transparent"} items-center justify-center`}
                      style={{ backgroundColor: c }}
                    >
                      {value === c && <Check size={16} color="white" />}
                    </TouchableOpacity>
                  ))}
                </View>

                <Text
                  className={`${subTextColor} text-[10px] mb-2 font-bold uppercase tracking-wider`}
                >
                  Premium Colors {isPremiumLocked && " (LVL 5)"}
                </Text>
                <View className="flex-row flex-wrap gap-3">
                  {PREMIUM_COLORS.map((c) => (
                    <TouchableOpacity
                      key={c}
                      disabled={isPremiumLocked}
                      onPress={() => onChange(c)}
                      className={`w-10 h-10 rounded-full border-2 ${value === c ? "border-blue-500" : "border-transparent"} items-center justify-center ${isPremiumLocked ? "opacity-30" : "opacity-100"}`}
                      style={{ backgroundColor: c }}
                    >
                      {isPremiumLocked ? (
                        <Lock size={12} color="white" />
                      ) : (
                        value === c && <Check size={16} color="white" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          }}
        />
      </View>

      {selectedType === "investment" && (
        <View className="mb-6">
          <Text
            className={`${subTextColor} text-[10px] mb-4 uppercase tracking-widest font-black`}
          >
            {t("accounts.investment_details")}
          </Text>

          <View className="flex-row gap-4 mb-4">
            <View className="flex-1">
              <Text className={`${subTextColor} text-[10px] mb-1`}>
                {t("accounts.asset_type")}
              </Text>
              <Controller
                control={control}
                name="assetType"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row gap-2">
                    {[
                      {
                        id: "gold",
                        label: t("accounts.asset_gold"),
                        unit: t("accounts.asset_unit_gold"),
                        icon: "Coins",
                      },
                      {
                        id: "usd",
                        label: "USD",
                        unit: "USD",
                        icon: "DollarSign",
                      },
                      { id: "eur", label: "EUR", unit: "EUR", icon: "Euro" },
                      { id: "btc", label: "BTC", unit: "BTC", icon: "Bitcoin" },
                    ].map((asset) => (
                      <TouchableOpacity
                        key={asset.id}
                        onPress={() => {
                          onChange(asset.id);
                          setValue("assetUnit", asset.unit);
                          setValue("icon", asset.icon);
                        }}
                        className={`px-3 py-2 rounded-lg border ${value === asset.id ? "border-yellow-400 bg-yellow-400/10" : "border-black/10"}`}
                      >
                        <Text
                          className={`text-[10px] font-bold ${value === asset.id ? "text-yellow-400" : subTextColor}`}
                        >
                          {asset.label}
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
                {t("accounts.asset_quantity")}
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
                {t("accounts.asset_unit")}
              </Text>
              <Controller
                control={control}
                name="assetUnit"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className={`${textColor} text-lg font-bold py-2 border-b border-black/10`}
                    placeholder={t("accounts.asset_unit_gold")}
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
              {" "}
              {t("accounts.asset_purchase_price", { unit: assetUnit })}{" "}
            </Text>
            <Controller
              control={control}
              name="assetPurchasePrice"
              render={({ field: { onChange, value } }) => {
                const displayValue = formatCurrencyInput(
                  value?.toString() || "",
                );
                const handleTextChange = (text: string) => {
                  const numericValue = text.replace(/[^0-9]/g, "");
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
              {t("accounts.asset_purchase_date")}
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
                          ? new Date(value).toLocaleDateString(
                              i18n.language === "vi" ? "vi-VN" : "en-US",
                            )
                          : t("accounts.select_date")}
                      </Text>
                    </View>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={value ? new Date(value) : new Date()}
                      mode="date"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onChange={(event, selectedDate) => {
                        if (Platform.OS === "android") setShowDatePicker(false);
                        if (selectedDate) {
                          onChange(selectedDate.toISOString().split("T")[0]);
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

          <View className="mb-4">
            <Text
              className={`${subTextColor} text-[10px] mb-1 uppercase tracking-widest`}
            >
              {t("accounts.source_account")}{" "}
              <Text className="text-red-400">*</Text>
            </Text>
            <Controller
              control={control}
              name="sourceAccountId"
              render={({ field: { onChange, value } }) => (
                <View className="flex-row flex-wrap gap-2 pt-2">
                  {accounts
                    .filter((a) =>
                      ["cash", "bank", "e-wallet"].includes(a.type),
                    )
                    .map((acc) => (
                      <TouchableOpacity
                        key={acc.id}
                        onPress={() => onChange(acc.id)}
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
            {errors.sourceAccountId && (
              <Text className="text-red-400 text-[10px] mt-1">
                {String(errors.sourceAccountId.message)}
              </Text>
            )}
          </View>

          <View className="p-3 rounded-xl bg-black/5 border border-black/10">
            <Text className={`${subTextColor} text-[10px] mb-1`}>
              {t("accounts.initial_investment_value")}
            </Text>
            <Text className={`${textColor} text-xl font-black`}>
              {formatCurrency(
                parseFloat(
                  assetQuantity?.toString().replace(/[^0-9.]/g, "") || "0",
                ) *
                  parseFloat(
                    assetPurchasePrice?.toString().replace(/[^0-9.]/g, "") ||
                      "0",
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
              ? t("accounts.savings_balance_label")
              : t("accounts.initial_balance_label")}
          </Text>
          <Controller
            control={control}
            name="initialBalance"
            render={({ field: { onChange, value } }) => {
              const displayValue = formatCurrencyInput(value?.toString() || "");
              return (
                <TextInput
                  className={`${textColor} text-xl font-bold py-3 border-b border-black/10`}
                  placeholder="0"
                  placeholderTextColor={
                    isLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.2)"
                  }
                  keyboardType="numeric"
                  value={displayValue}
                  onChangeText={(text) => {
                    const numericValue = text.replace(/\D/g, "");
                    onChange(numericValue ? parseInt(numericValue, 10) : 0);
                  }}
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
            {t("accounts.savings_details")}
          </Text>

          <View className="mb-4">
            <Text className={`${subTextColor} text-[10px] mb-1`}>
              {t("accounts.bank_name")}
            </Text>
            <Controller
              control={control}
              name="bankName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={`${textColor} text-base font-bold py-2 border-b border-black/5`}
                  placeholder={t("accounts.placeholder_bank")}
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
                {t("accounts.interest_rate")}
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
                {t("accounts.term")}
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
                  />
                )}
              />
            </View>
          </View>

          <View className="mb-4 p-4 rounded-2xl bg-green-500/10 border border-green-500/20">
            <View className="flex-row justify-between items-center mb-1">
              <Text className={`${subTextColor} text-[10px]`}>
                {t("accounts.estimated_interest")}
              </Text>
              <Text className="text-green-500 text-sm font-black">
                +
                {formatCurrency(
                  (() => {
                    const principal = Number(watch("initialBalance") || 0);
                    const rate = Number(watch("interestRate") || 0) / 100;
                    const termMonths = Number(watch("term") || 0);
                    const startDate = new Date(
                      watch("startDate") || new Date(),
                    );

                    // Tính ngày đáo hạn
                    const maturityDate = new Date(startDate);
                    maturityDate.setMonth(maturityDate.getMonth() + termMonths);

                    // Tính số ngày thực tế
                    const diffTime =
                      maturityDate.getTime() - startDate.getTime();
                    const diffDays = Math.ceil(
                      diffTime / (1000 * 60 * 60 * 24),
                    );

                    return principal * rate * (diffDays / 365);
                  })(),
                )}
              </Text>
            </View>
            <View className="flex-row justify-between items-center">
              <Text className={`${subTextColor} text-[10px]`}>
                {t("accounts.expected_total")}
              </Text>
              <Text className={`${textColor} text-base font-black`}>
                {formatCurrency(
                  (() => {
                    const principal = Number(watch("initialBalance") || 0);
                    const rate = Number(watch("interestRate") || 0) / 100;
                    const termMonths = Number(watch("term") || 0);
                    const startDate = new Date(
                      watch("startDate") || new Date(),
                    );

                    const maturityDate = new Date(startDate);
                    maturityDate.setMonth(maturityDate.getMonth() + termMonths);

                    const diffTime =
                      maturityDate.getTime() - startDate.getTime();
                    const diffDays = Math.ceil(
                      diffTime / (1000 * 60 * 60 * 24),
                    );

                    return principal + principal * rate * (diffDays / 365);
                  })(),
                )}
              </Text>
            </View>
          </View>

          <View className="mb-4">
            <Text className={`${subTextColor} text-[10px] mb-1`}>
              {t("accounts.start_date")}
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
                          ? new Date(value).toLocaleDateString(
                              i18n.language === "vi" ? "vi-VN" : "en-US",
                            )
                          : t("accounts.select_date")}
                      </Text>
                    </View>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={value ? new Date(value) : new Date()}
                      mode="date"
                      display={Platform.OS === "ios" ? "spinner" : "default"}
                      onChange={(event, selectedDate) => {
                        if (Platform.OS === "android") setShowDatePicker(false);
                        if (selectedDate) {
                          onChange(selectedDate.toISOString().split("T")[0]);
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

          <View className="mb-4">
            <Text className={`${subTextColor} text-[10px] mb-1`}>
              {t("accounts.source_account")}
            </Text>
            <Controller
              control={control}
              name="sourceAccountId"
              render={({ field: { onChange, value } }) => (
                <View className="flex-row flex-wrap gap-2 pt-2">
                  {accounts
                    .filter((a) =>
                      ["cash", "bank", "e-wallet"].includes(a.type),
                    )
                    .map((acc) => (
                      <TouchableOpacity
                        key={acc.id}
                        onPress={() => onChange(acc.id)}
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

          <View className="mb-4">
            <Text className={`${subTextColor} text-[10px] mb-1`}>
              {t("accounts.receiving_account")}
            </Text>
            <Controller
              control={control}
              name="receivingAccountId"
              render={({ field: { onChange, value } }) => (
                <View className="flex-row flex-wrap gap-2 pt-2">
                  {accounts
                    .filter((a) =>
                      ["cash", "bank", "e-wallet"].includes(a.type),
                    )
                    .map((acc) => (
                      <TouchableOpacity
                        key={acc.id}
                        onPress={() => onChange(acc.id)}
                        className={`px-3 py-2 rounded-xl border ${value === acc.id ? "border-blue-400 bg-blue-400/10" : "border-black/5 bg-black/5"}`}
                      >
                        <Text
                          className={`text-[10px] ${value === acc.id ? "text-blue-400 font-bold" : subTextColor}`}
                        >
                          {acc.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                </View>
              )}
            />
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View className="flex-row gap-4 mb-6">
        {editingAccount && (
          <TouchableOpacity
            onPress={onDelete}
            className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 items-center justify-center"
          >
            <Trash2 size={20} color="#EF4444" />
          </TouchableOpacity>
        )}

        {editingAccount && editingAccount.type === "savings" && onSettle && (
          <TouchableOpacity
            onPress={onSettle}
            className="flex-1 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl py-4 items-center justify-center flex-row gap-2"
          >
            <Check size={18} color="#10B981" />
            <Text className="text-emerald-500 font-black text-sm">
              {t("accounts.btn_settle", "Tất toán")}
            </Text>
          </TouchableOpacity>
        )}

        <Button
          title={
            editingAccount ? t("accounts.btn_update") : t("accounts.btn_create")
          }
          onPress={handleSubmit(onSubmit, onFormError)}
          className={`rounded-2xl py-4 ${editingAccount && editingAccount.type === "savings" ? "flex-1" : "flex-[3]"} bg-blue-500`}
        />
      </View>
    </View>
  );
};

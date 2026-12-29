import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useToastStore } from "@/store/useToastStore";
import { formatExchangeRate } from "@/utils/format";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  Bitcoin,
  Check,
  ChevronLeft,
  Coins,
  DollarSign,
  Edit2,
  RefreshCw,
  TrendingUp,
  X,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ExchangeRatesScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { showToast } = useToastStore();
  const {
    appTheme,
    exchangeRates,
    goldPrices,
    selectedGoldType,
    updateExchangeRate,
    fetchExternalRates,
    fetchGoldPrices,
    selectGoldType,
  } = useSettingsStore();
  const { textColor, subTextColor, isLight, borderColor } = useThemeColors();

  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [rates, setRates] = useState({
    gold: "",
    usd: "",
    eur: "",
    btc: "",
  });

  useEffect(() => {
    if (goldPrices.length === 0) {
      fetchGoldPrices().catch(console.error);
    }
  }, [goldPrices.length, fetchGoldPrices]);

  const handleRefreshAll = async () => {
    try {
      setIsRefreshing(true);
      Haptics.selectionAsync();
      await fetchExternalRates();
      showToast(t("settings.exchange_rates.refresh_success"), "success");
    } catch (error) {
      console.error(error);
      showToast(t("settings.exchange_rates.update_error"), "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  const selectedGoldEntry =
    goldPrices.find((g) => g.code === selectedGoldType) || goldPrices[0];

  useEffect(() => {
    setRates({
      gold: formatExchangeRate(exchangeRates.gold.toString()),
      usd: formatExchangeRate(exchangeRates.usd.toString()),
      eur: formatExchangeRate(exchangeRates.eur.toString()),
      btc: formatExchangeRate(exchangeRates.btc.toString()),
    });
  }, [exchangeRates]);

  const handleUpdateRate = async (key: string) => {
    const isVi = i18n.language === "vi";
    const rawValue = rates[key as keyof typeof rates]
      .replace(new RegExp(`\\${isVi ? "." : ","}`, "g"), "")
      .replace(/,/g, ".");
    const value = parseFloat(rawValue);

    if (isNaN(value) || value < 0) {
      showToast(t("settings.exchange_rates.invalid_price"), "error");
      return;
    }

    try {
      await updateExchangeRate(key, value);
      setEditingKey(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast(t("common.success"), "success");
    } catch (error) {
      console.error(error);
      showToast(t("settings.exchange_rates.update_error"), "error");
    }
  };

  const RateCard = ({
    id,
    label,
    value,
    currentValue,
    onChange,
    onSave,
    icon: Icon,
    color,
    secondaryValue,
    secondaryLabel,
  }: {
    id: string;
    label: string;
    value: string;
    currentValue: number;
    onChange: (text: string) => void;
    onSave: () => void;
    icon: any;
    color: string;
    secondaryValue?: string;
    secondaryLabel?: string;
  }) => {
    const isEditing = editingKey === id;

    return (
      <GlassCard
        intensity={isLight ? 60 : 25}
        className="p-5 mb-4"
        borderRadius={24}
      >
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <View
              className="w-10 h-10 rounded-xl items-center justify-center mr-3"
              style={{ backgroundColor: `${color}20` }}
            >
              <Icon size={20} color={color} />
            </View>
            <View>
              <Text className={`${textColor} font-bold text-base`}>
                {label}
              </Text>
              {!isEditing && (
                <Text className={`${subTextColor} text-[10px] font-medium`}>
                  {t("settings.exchange_rates.current_rate")}
                </Text>
              )}
            </View>
          </View>

          {!isEditing && id !== "usd" && id !== "eur" && id !== "btc" && (
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setEditingKey(id);
              }}
              className={`w-8 h-8 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
            >
              <Edit2 size={14} color={color} />
            </TouchableOpacity>
          )}
        </View>

        {isEditing ? (
          <View className="flex-row items-center gap-2">
            <View
              className={`flex-1 h-12 rounded-xl border ${borderColor} px-4 flex-row items-center ${isLight ? "bg-black/5" : "bg-white/5"}`}
            >
              <TextInput
                className={`flex-1 ${textColor} font-bold text-lg`}
                value={value}
                onChangeText={(text) => onChange(formatExchangeRate(text))}
                keyboardType="numeric"
                autoFocus
                placeholder={t("settings.exchange_rates.placeholder")}
                placeholderTextColor={isLight ? "#00000040" : "#FFFFFF40"}
              />
            </View>
            <TouchableOpacity
              onPress={() => setEditingKey(null)}
              className={`w-12 h-12 rounded-xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
            >
              <X size={20} color={isLight ? "#000" : "#fff"} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSave}
              className="w-12 h-12 rounded-xl bg-purple-600 items-center justify-center"
            >
              <Check size={20} color="white" />
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <View className="flex-row items-baseline gap-1">
              <Text className={`${textColor} text-2xl font-black`}>
                {formatExchangeRate(currentValue.toString()) || "0"}
              </Text>
              <Text className={`${subTextColor} text-xs font-bold`}>VND</Text>
            </View>
            {secondaryValue && (
              <View className="flex-row items-baseline gap-1 mt-1">
                <Text className={`${subTextColor} text-sm font-bold`}>
                  {secondaryValue}
                </Text>
                <Text className={`${subTextColor} text-[10px] font-medium`}>
                  {secondaryLabel}
                </Text>
              </View>
            )}
          </View>
        )}
      </GlassCard>
    );
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View className="px-6 pt-[60px] mb-8">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 pr-2">
              <TouchableOpacity
                onPress={() => router.back()}
                className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center mr-4`}
              >
                <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
              </TouchableOpacity>
              <View>
                <Text
                  className={`${textColor} text-3xl font-black tracking-tight`}
                >
                  {t("settings.exchange_rates.title")}
                </Text>
                <Text
                  className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
                >
                  {t("settings.exchange_rates.subtitle")}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleRefreshAll}
              disabled={isRefreshing}
              className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
            >
              {isRefreshing ? (
                <ActivityIndicator size="small" color="#F59E0B" />
              ) : (
                <RefreshCw
                  size={18}
                  color={isLight ? "#0F172A" : "#FFFFFF"}
                />
              )}
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          {/* Gold Card with live tinthanhduymong.vn prices & type selector */}
          <GlassCard
            intensity={isLight ? 60 : 25}
            className="p-5 mb-4"
            borderRadius={24}
          >
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <View
                  className="w-10 h-10 rounded-xl items-center justify-center mr-3"
                  style={{ backgroundColor: "#F59E0B20" }}
                >
                  <Coins size={20} color="#F59E0B" />
                </View>
                <View>
                  <Text className={`${textColor} font-bold text-base`}>
                    {selectedGoldEntry
                      ? `${selectedGoldEntry.name} (VND/${selectedGoldEntry.unit})`
                      : t("settings.exchange_rates.gold")}
                  </Text>
                  <Text className={`${subTextColor} text-[10px] font-medium`}>
                    {t("settings.exchange_rates.gold_source")}
                    {selectedGoldEntry?.source
                      ? ` • ${selectedGoldEntry.source}`
                      : ""}
                  </Text>
                </View>
              </View>

              {editingKey !== "gold" && (
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setEditingKey("gold");
                  }}
                  className={`w-8 h-8 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
                >
                  <Edit2 size={14} color="#F59E0B" />
                </TouchableOpacity>
              )}
            </View>

            {goldPrices.length > 0 && editingKey !== "gold" && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-4"
                contentContainerStyle={{ paddingRight: 8 }}
              >
                {goldPrices.map((g) => {
                  const isActive = g.code === (selectedGoldEntry?.code || "24K");
                  return (
                    <TouchableOpacity
                      key={g.code}
                      onPress={() => {
                        Haptics.selectionAsync();
                        selectGoldType(g.code);
                      }}
                      className={`px-3 py-1.5 rounded-full border mr-2 ${
                        isActive
                          ? "border-amber-500 bg-amber-500/15"
                          : isLight
                            ? "border-black/10 bg-black/5"
                            : "border-white/10 bg-white/5"
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          isActive ? "text-amber-500" : textColor
                        }`}
                      >
                        {g.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {editingKey === "gold" ? (
              <View className="flex-row items-center gap-2">
                <View
                  className={`flex-1 h-12 rounded-xl border ${borderColor} px-4 flex-row items-center ${isLight ? "bg-black/5" : "bg-white/5"}`}
                >
                  <TextInput
                    className={`flex-1 ${textColor} font-bold text-lg`}
                    value={rates.gold}
                    onChangeText={(text) =>
                      setRates({ ...rates, gold: formatExchangeRate(text) })
                    }
                    keyboardType="numeric"
                    autoFocus
                    placeholder={t("settings.exchange_rates.placeholder")}
                    placeholderTextColor={isLight ? "#00000040" : "#FFFFFF40"}
                  />
                </View>
                <TouchableOpacity
                  onPress={() => setEditingKey(null)}
                  className={`w-12 h-12 rounded-xl ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
                >
                  <X size={20} color={isLight ? "#000" : "#fff"} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleUpdateRate("gold")}
                  className="w-12 h-12 rounded-xl bg-purple-600 items-center justify-center"
                >
                  <Check size={20} color="white" />
                </TouchableOpacity>
              </View>
            ) : selectedGoldEntry ? (
              <View className="flex-row gap-3">
                <View
                  className={`flex-1 p-3 rounded-2xl ${
                    isLight ? "bg-black/5" : "bg-white/5"
                  }`}
                >
                  <Text className={`${subTextColor} text-[10px] font-bold uppercase`}>
                    {t("settings.exchange_rates.gold_buy")}
                  </Text>
                  <View className="flex-row items-baseline gap-1 mt-0.5">
                    <Text className={`${textColor} text-lg font-black`}>
                      {formatExchangeRate(selectedGoldEntry.buyPrice.toString())}
                    </Text>
                    <Text className={`${subTextColor} text-[10px] font-bold`}>
                      VND
                    </Text>
                  </View>
                </View>
                <View
                  className={`flex-1 p-3 rounded-2xl ${
                    isLight ? "bg-black/5" : "bg-white/5"
                  }`}
                >
                  <Text className={`${subTextColor} text-[10px] font-bold uppercase`}>
                    {t("settings.exchange_rates.gold_sell")}
                  </Text>
                  <View className="flex-row items-baseline gap-1 mt-0.5">
                    <Text className="text-amber-500 text-lg font-black">
                      {formatExchangeRate(selectedGoldEntry.sellPrice.toString())}
                    </Text>
                    <Text className={`${subTextColor} text-[10px] font-bold`}>
                      VND
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View className="flex-row items-baseline gap-1">
                <Text className={`${textColor} text-2xl font-black`}>
                  {formatExchangeRate(exchangeRates.gold.toString()) || "0"}
                </Text>
                <Text className={`${subTextColor} text-xs font-bold`}>VND</Text>
              </View>
            )}
          </GlassCard>

          <RateCard
            id="usd"
            label={t("settings.exchange_rates.usd")}
            value={rates.usd}
            currentValue={exchangeRates.usd}
            onChange={(text) => setRates({ ...rates, usd: text })}
            onSave={() => handleUpdateRate("usd")}
            icon={DollarSign}
            color="#10B981"
          />

          <RateCard
            id="eur"
            label={t("settings.exchange_rates.eur")}
            value={rates.eur}
            currentValue={exchangeRates.eur}
            onChange={(text) => setRates({ ...rates, eur: text })}
            onSave={() => handleUpdateRate("eur")}
            icon={TrendingUp}
            color="#3B82F6"
          />

          <RateCard
            id="btc"
            label={t("settings.exchange_rates.btc")}
            value={rates.btc}
            currentValue={exchangeRates.btc}
            onChange={(text) => setRates({ ...rates, btc: text })}
            onSave={() => handleUpdateRate("btc")}
            icon={Bitcoin}
            color="#F97316"
            secondaryValue={formatExchangeRate(
              (exchangeRates.btc_usd || 0).toString(),
            )}
            secondaryLabel="USD"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

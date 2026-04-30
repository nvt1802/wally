import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  ChevronLeft,
  Coins,
  DollarSign,
  TrendingUp,
  Bitcoin,
  Edit2,
  Check,
  X,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useToastStore } from "@/store/useToastStore";
import { useState, useEffect } from "react";
import {
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

export default function ExchangeRatesScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { showToast } = useToastStore();
  const { appTheme, exchangeRates, updateExchangeRate, fetchSettings } = useSettingsStore();
  const { textColor, subTextColor, isLight, iconColor, borderColor } = useThemeColors();

  const [editingKey, setEditingKey] = useState<string | null>(null);

  const [rates, setRates] = useState({
    gold: "",
    usd: "",
    eur: "",
    btc: "",
  });

  const formatNumber = (num: string) => {
    if (!num) return "";
    const numericValue = num.replace(/\D/g, "");
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  useEffect(() => {
    setRates({
      gold: formatNumber(exchangeRates.gold.toString()),
      usd: formatNumber(exchangeRates.usd.toString()),
      eur: formatNumber(exchangeRates.eur.toString()),
      btc: formatNumber(exchangeRates.btc.toString()),
    });
  }, [exchangeRates]);

  const handleUpdateRate = async (key: string) => {
    const rawValue = rates[key as keyof typeof rates].replace(/,/g, "");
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
      showToast(t("settings.exchange_rates.update_error"), "error");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === "vi" ? "vi-VN" : "en-US", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const RateCard = ({ 
    id,
    label, 
    value, 
    currentValue,
    onChange, 
    onSave, 
    icon: Icon, 
    color 
  }: { 
    id: string,
    label: string, 
    value: string, 
    currentValue: number,
    onChange: (text: string) => void, 
    onSave: () => void,
    icon: any,
    color: string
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
            <View className="w-10 h-10 rounded-xl items-center justify-center mr-3" style={{ backgroundColor: `${color}20` }}>
              <Icon size={20} color={color} />
            </View>
            <View>
              <Text className={`${textColor} font-bold text-base`}>{label}</Text>
              {!isEditing && (
                <Text className={`${subTextColor} text-[10px] font-medium`}>
                  {t("settings.exchange_rates.current_rate")}
                </Text>
              )}
            </View>
          </View>
          
          {!isEditing && (
            <TouchableOpacity 
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setEditingKey(id);
              }}
              className={`w-8 h-8 rounded-full ${isLight ? 'bg-black/5' : 'bg-white/10'} items-center justify-center`}
            >
              <Edit2 size={14} color={color} />
            </TouchableOpacity>
          )}
        </View>
        
        {isEditing ? (
          <View className="flex-row items-center gap-2">
            <View className={`flex-1 h-12 rounded-xl border ${borderColor} px-4 flex-row items-center ${isLight ? 'bg-black/5' : 'bg-white/5'}`}>
              <TextInput
                className={`flex-1 ${textColor} font-bold text-lg`}
                value={value}
                onChangeText={(text) => onChange(formatNumber(text))}
                keyboardType="numeric"
                autoFocus
                placeholder={t("settings.exchange_rates.placeholder")}
                placeholderTextColor={isLight ? "#00000040" : "#FFFFFF40"}
              />
            </View>
            <TouchableOpacity
              onPress={() => setEditingKey(null)}
              className={`w-12 h-12 rounded-xl ${isLight ? 'bg-black/5' : 'bg-white/10'} items-center justify-center`}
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
          <View className="flex-row items-baseline gap-1">
            <Text className={`${textColor} text-2xl font-black`}>
              {formatNumber(currentValue.toString()) || "0"}
            </Text>
            <Text className={`${subTextColor} text-xs font-bold`}>VND</Text>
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
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center mr-4`}
            >
              <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
            <View>
              <Text className={`${textColor} text-3xl font-black tracking-tight`}>
                {t("settings.exchange_rates.title")}
              </Text>
              <Text className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}>
                {t("settings.exchange_rates.subtitle")}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <RateCard
            id="gold"
            label={t("settings.exchange_rates.gold")}
            value={rates.gold}
            currentValue={exchangeRates.gold}
            onChange={(text) => setRates({ ...rates, gold: text })}
            onSave={() => handleUpdateRate("gold")}
            icon={Coins}
            color="#F59E0B"
          />
          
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
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

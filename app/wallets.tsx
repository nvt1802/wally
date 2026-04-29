import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useWalletStore } from "@/store/useWalletStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { Stack, useRouter } from "expo-router";
import {
  CheckCircle2,
  ChevronLeft,
  Mail,
  QrCode,
  Share2,
  Shield,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function SharedWalletsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    invitations,
    sharedWallets,
    fetchData,
    inviteMember,
    acceptInvitation,
  } = useWalletStore();
  const { appTheme } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleInvite = async () => {
    if (!inviteEmail) return;
    setIsInviting(true);
    try {
      await inviteMember(inviteEmail);
      Alert.alert(t("common.success"), t("wallets.success_invite", { email: inviteEmail }));
      setInviteEmail("");
    } catch (error: any) {
      Alert.alert(t("common.error"), error.message);
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle={isLight ? "dark-content" : "light-content"} />
      <View style={{ flex: 1 }}>
        <View className="px-6 pt-[60px] mb-8">
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className={`w-10 h-10 items-center justify-center rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} mr-4`}
            >
              <ChevronLeft size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
            <View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {t("wallets.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
              >
                {t("wallets.subtitle")}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* Summary Card */}
          <GlassCard
            intensity={isLight ? 60 : 20}
            className="p-6 mb-8 mt-4"
            borderRadius={32}
          >
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-10 h-10 rounded-2xl bg-indigo-500 items-center justify-center">
                <Users size={20} color="white" />
              </View>
              <View>
                <Text
                  className={`${subTextColor} text-xs font-bold uppercase tracking-widest`}
                >
                  {t("wallets.sharing_status")}
                </Text>
                <Text className={`${textColor} text-2xl font-black`}>
                  {t("wallets.shared_wallets_count", { count: sharedWallets.length })}
                </Text>
              </View>
            </View>
            <View
              className={`h-[1px] ${isLight ? "bg-black/5" : "bg-white/10"} my-4`}
            />

            {/* Quick Invite Section */}
            <View>
              <Text
                className={`${subTextColor} text-[10px] font-bold uppercase mb-2`}
              >
                {t("wallets.invite_member")}
              </Text>
              <View className="flex-row gap-2">
                <View
                  className={`flex-1 flex-row items-center ${isLight ? "bg-black/5" : "bg-white/5"} rounded-xl px-4 border ${isLight ? "border-black/5" : "border-white/5"}`}
                >
                  <Mail
                    size={16}
                    color={
                      isLight ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.3)"
                    }
                  />
                  <TextInput
                    className={`flex-1 h-12 ml-2 ${textColor} text-sm`}
                    placeholder={t("wallets.email_placeholder")}
                    placeholderTextColor={
                      isLight ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.3)"
                    }
                    value={inviteEmail}
                    onChangeText={setInviteEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
                <TouchableOpacity
                  onPress={handleInvite}
                  disabled={isInviting || !inviteEmail}
                  className={`w-12 h-12 items-center justify-center rounded-xl ${!inviteEmail ? "bg-indigo-500/30" : "bg-indigo-500"}`}
                >
                  {isInviting ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <UserPlus size={20} color="white" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </GlassCard>

          {/* Invitations Section */}
          {invitations.length > 0 && (
            <View className="mb-8">
              <Text className="text-amber-500 text-xs font-black uppercase tracking-widest mb-4 ml-2">
                {t("wallets.pending_invitations", { count: invitations.length })}
              </Text>
              {invitations.map((item) => (
                <GlassCard
                  key={item.id}
                  intensity={isLight ? 60 : 30}
                  className="p-5 mb-4 border-amber-500/20"
                  borderRadius={24}
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center gap-3">
                      <View className="w-10 h-10 rounded-full bg-amber-500/20 items-center justify-center">
                        <Mail size={20} color="#F59E0B" />
                      </View>
                      <View>
                        <Text className={`${textColor} font-black text-sm`}>
                          {item.fromEmail}
                        </Text>
                        <Text className={`${subTextColor} text-[10px]`}>
                          {t("wallets.invite_message")}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        onPress={() => acceptInvitation(item.id)}
                        className="w-8 h-8 rounded-full bg-green-500 items-center justify-center"
                      >
                        <CheckCircle2 size={16} color="white" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        className={`w-8 h-8 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
                      >
                        <XCircle
                          size={16}
                          color={isLight ? "rgba(0,0,0,0.4)" : "white/60"}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </GlassCard>
              ))}
            </View>
          )}

          <Text
            className={`${subTextColor} text-xs font-black uppercase tracking-widest mb-4 ml-2`}
          >
            {t("wallets.your_wallets")}
          </Text>

          {sharedWallets.length === 0 ? (
            <View className="items-center py-10">
              <GlassCard
                intensity={isLight ? 40 : 10}
                className="p-8 items-center w-full"
                borderRadius={24}
              >
                <Shield
                  size={40}
                  color={isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"}
                />
                <Text
                  className={`${subTextColor} text-sm font-bold mt-4 text-center`}
                >
                  {t("wallets.no_shared_wallets")}
                </Text>
              </GlassCard>
            </View>
          ) : (
            sharedWallets.map((item) => (
              <GlassCard
                key={item.id}
                intensity={25}
                className="p-5 mb-4"
                borderRadius={24}
              >
                <View className="flex-row justify-between items-center">
                  <View className="flex-row items-center gap-4">
                    <View
                      className={`w-12 h-12 rounded-2xl ${isLight ? "bg-indigo-500/10" : "bg-white/10"} items-center justify-center`}
                    >
                      <Share2 size={24} color="#818CF8" />
                    </View>
                    <View>
                      <Text className={`${textColor} font-black text-base`}>
                        {item.name}
                      </Text>
                      <Text className={`${subTextColor} text-xs font-bold`}>
                        {t("wallets.owner", { email: item.ownerEmail })}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      // Logic to switch current active wallet
                      Alert.alert(
                        t("common.success"),
                        t("wallets.switch_wallet_alert"),
                      );
                    }}
                    className={`w-10 h-10 rounded-xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
                  >
                    <QrCode size={18} color={isLight ? "#0F172A" : "white"} />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            ))
          )}

          <View className="h-10" />
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

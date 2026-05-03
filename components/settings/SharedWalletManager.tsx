import { GlassCard } from "@/components/ui/GlassCard";
import { WalletService, WalletShare } from "@/services/WalletService";
import { useToastStore } from "@/store/useToastStore";
import * as Haptics from "expo-haptics";
import { Mail, Share2, Shield, UserPlus, Users, X } from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface SharedWalletManagerProps {
  onClose: () => void;
  isLight: boolean;
}

export const SharedWalletManager: React.FC<SharedWalletManagerProps> = ({
  onClose,
  isLight,
}) => {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [shares, setShares] = useState<WalletShare[]>([]);
  const { showToast } = useToastStore();

  const loadShares = React.useCallback(async () => {
    try {
      const data = await WalletService.getSharedWallets();
      setShares(data);
    } catch (error) {
      console.error("Failed to load shares:", error);
    }
  }, []);

  React.useEffect(() => {
    loadShares();
  }, [loadShares]);

  const handleInvite = async () => {
    if (!email || !email.includes("@")) {
      showToast(t("shared_wallet.error_invalid_email"));
      return;
    }

    try {
      setLoading(true);
      await WalletService.inviteMember(email);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast(t("shared_wallet.success_invite", { email }));
      setEmail("");
      loadShares(); // Refresh the list
    } catch (error) {
      console.error(error);
      showToast(t("shared_wallet.error_invite"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 px-6 pt-12 bg-slate-900/95">
      <View className="flex-row justify-between items-center mb-8">
        <View className="flex-row items-center gap-3">
          <View className="w-10 h-10 rounded-2xl bg-purple-500 items-center justify-center">
            <Users size={20} color="white" />
          </View>
          <Text className="text-white text-xl font-black">
            {t("shared_wallet.title")}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onClose}
          className="w-10 h-10 items-center justify-center rounded-full bg-white/10"
        >
          <X size={20} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Invite Section */}
        <GlassCard intensity={20} className="p-6 mb-8" borderRadius={32}>
          <Text className="text-white text-sm font-black mb-4 uppercase tracking-widest">
            {t("shared_wallet.invite_member")}
          </Text>
          <View className="flex-row gap-3">
            <View className="flex-1 h-12 bg-white/5 rounded-2xl px-4 flex-row items-center border border-white/10">
              <Mail size={16} color="rgba(255,255,255,0.4)" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder={t("shared_wallet.email_placeholder")}
                placeholderTextColor="rgba(255,255,255,0.3)"
                className="flex-1 ml-3 text-white text-sm"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <TouchableOpacity
              onPress={handleInvite}
              disabled={loading}
              className="w-12 h-12 bg-blue-500 rounded-2xl items-center justify-center"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <UserPlus size={20} color="white" />
              )}
            </TouchableOpacity>
          </View>
          <Text className="text-slate-400 text-[10px] mt-4 leading-4">
            {t("shared_wallet.invite_desc")}
          </Text>
        </GlassCard>

        {/* QR Sharing */}
        <GlassCard
          intensity={15}
          className="p-6 mb-8 flex-row items-center justify-between"
          borderRadius={32}
        >
          <View className="flex-1">
            <Text className="text-white text-sm font-black mb-1">
              {t("shared_wallet.qr_share")}
            </Text>
            <Text className="text-slate-400 text-xs">
              {t("shared_wallet.qr_desc")}
            </Text>
          </View>
          <TouchableOpacity className="w-12 h-12 bg-white/5 rounded-2xl items-center justify-center border border-white/10">
            <Share2 size={20} color="#60A5FA" />
          </TouchableOpacity>
        </GlassCard>

        {/* Active Connections */}
        <Text className="text-white/60 text-xs font-black uppercase tracking-widest mb-4 ml-2">
          {t("shared_wallet.active_connections")}
        </Text>

        {shares.length === 0 ? (
          <View className="items-center py-10">
            <Text className="text-white/20 text-sm font-bold">
              {t("shared_wallet.no_connections")}
            </Text>
          </View>
        ) : (
          shares.map((share, idx) => (
            <GlassCard
              key={idx}
              intensity={25}
              className="p-4 mb-3 flex-row items-center justify-between"
              borderRadius={24}
            >
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-full bg-blue-500/20 items-center justify-center">
                  <Shield size={18} color="#60A5FA" />
                </View>
                <View>
                  <Text className="text-white text-sm font-bold">
                    {share.ownerEmail}
                  </Text>
                  <Text className="text-slate-400 text-[10px] uppercase font-black">
                    {share.status}
                  </Text>
                </View>
              </View>
              <TouchableOpacity className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center">
                <X size={14} color="#EF4444" />
              </TouchableOpacity>
            </GlassCard>
          ))
        )}
      </ScrollView>
    </View>
  );
};

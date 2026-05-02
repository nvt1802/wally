import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useWalletStore } from "@/store/useWalletStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  CheckCircle2,
  ChevronLeft,
  LogOut,
  Mail,
  Share2,
  UserMinus,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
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
    members,
    fetchData,
    inviteMember,
    acceptInvitation,
    declineInvitation,
    removeMember,
    leaveWallet,
  } = useWalletStore();
  const { appTheme } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();
  const [inviteEmail, setInviteEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  // Dialog State
  const [dialogConfig, setDialogConfig] = useState<{
    visible: boolean;
    type: "remove" | "leave" | null;
    targetId: string;
    targetEmail: string;
  }>({
    visible: false,
    type: null,
    targetId: "",
    targetEmail: "",
  });

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleInvite = async () => {
    if (!inviteEmail) return;

    setIsInviting(true);
    const { showToast } = (await import("@/store/useToastStore")).useToastStore.getState();

    try {
      await inviteMember(inviteEmail);
      setInviteEmail("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast(t("wallets.success_invite", { email: inviteEmail }), "success");
    } catch (error) {
      console.error("Failed to invite member:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showToast(t("wallets.error_invite"), "error");
    } finally {
      setIsInviting(false);
    }
  };

  const confirmRemoveMember = (uid: string, email: string) => {
    setDialogConfig({
      visible: true,
      type: "remove",
      targetId: uid,
      targetEmail: email,
    });
  };

  const confirmLeaveWallet = (ownerId: string, ownerEmail: string) => {
    setDialogConfig({
      visible: true,
      type: "leave",
      targetId: ownerId,
      targetEmail: ownerEmail,
    });
  };

  const handleConfirmAction = async () => {
    if (!dialogConfig.type) return;
    const { showToast } = (await import("@/store/useToastStore")).useToastStore.getState();

    try {
      if (dialogConfig.type === "remove") {
        await removeMember(dialogConfig.targetId);
        showToast(t("common.success"), "success");
      } else {
        await leaveWallet(dialogConfig.targetId);
        showToast(t("common.success"), "success");
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Wallet action failed:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      showToast(t("common.error"), "error");
    } finally {
      setDialogConfig({ ...dialogConfig, visible: false });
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
          {/* Quick Invite Section */}
          <GlassCard
            intensity={isLight ? 60 : 20}
            className="p-6 mb-8"
            borderRadius={32}
          >
            <View className="flex-row items-center gap-3 mb-4">
              <View className="w-10 h-10 rounded-2xl bg-indigo-500 items-center justify-center">
                <UserPlus size={20} color="white" />
              </View>
              <View>
                <Text
                  className={`${subTextColor} text-[10px] font-bold uppercase tracking-widest`}
                >
                  {t("wallets.invite_member")}
                </Text>
                <Text className={`${textColor} text-xl font-black`}>
                  {t("wallets.add_colleague")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-2">
              <View
                className={`flex-1 flex-row items-center ${isLight ? "bg-black/5" : "bg-white/5"} rounded-xl px-4 border ${isLight ? "border-black/5" : "border-white/5"}`}
              >
                <Mail
                  size={16}
                  color={isLight ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.3)"}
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
          </GlassCard>

          {/* Invitations Section */}
          {invitations.length > 0 && (
            <View className="mb-8">
              <Text className="text-amber-500 text-xs font-black uppercase tracking-widest mb-4 ml-2">
                {t("wallets.pending_invitations", {
                  count: invitations.length,
                })}
              </Text>
              {invitations.map((item) => (
                <GlassCard
                  key={item.id}
                  intensity={isLight ? 60 : 30}
                  className="p-5 mb-4 border-amber-500/20"
                  borderRadius={24}
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center gap-3 flex-1">
                      <View className="w-10 h-10 rounded-full bg-amber-500/20 items-center justify-center">
                        <Mail size={20} color="#F59E0B" />
                      </View>
                      <View className="flex-1 mr-2">
                        <Text
                          className={`${textColor} font-black text-sm`}
                          numberOfLines={1}
                        >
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
                        onPress={() => declineInvitation(item.id)}
                        className={`w-8 h-8 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center`}
                      >
                        <XCircle
                          size={16}
                          color={isLight ? "rgba(239, 68, 68, 0.6)" : "#EF4444"}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </GlassCard>
              ))}
            </View>
          )}

          {/* Members (Shared BY me) */}
          <View className="mb-8">
            <Text
              className={`${subTextColor} text-xs font-black uppercase tracking-widest mb-4 ml-2`}
            >
              {t("wallets.members_title")}
            </Text>
            {members.length === 0 ? (
              <View
                className={`p-6 rounded-3xl border border-dashed ${isLight ? "border-black/10" : "border-white/10"} items-center`}
              >
                <Text
                  className={`${subTextColor} text-[10px] font-bold text-center`}
                >
                  {t("wallets.no_members")}
                </Text>
              </View>
            ) : (
              members.map((member) => (
                <GlassCard
                  key={member.uid}
                  intensity={20}
                  className="p-4 mb-3"
                  borderRadius={20}
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center gap-3">
                      <View
                        className={`w-10 h-10 rounded-xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
                      >
                        <Users
                          size={18}
                          color={isLight ? "#0F172A" : "white"}
                        />
                      </View>
                      <View>
                        <Text className={`${textColor} font-bold text-sm`}>
                          {member.email}
                        </Text>
                        <Text className={`${subTextColor} text-[9px]`}>
                          {t("wallets.joined")}{" "}
                          {new Date(member.joinedAt).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() =>
                        confirmRemoveMember(member.uid, member.email)
                      }
                      className="w-8 h-8 rounded-lg bg-red-500/10 items-center justify-center"
                    >
                      <XCircle size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </GlassCard>
              ))
            )}
          </View>

          {/* Shared Wallets (Shared WITH me) */}
          <View className="mb-8">
            <Text
              className={`${subTextColor} text-xs font-black uppercase tracking-widest mb-4 ml-2`}
            >
              {t("wallets.accessible_title")}
            </Text>
            {sharedWallets.length === 0 ? (
              <View
                className={`p-6 rounded-3xl border border-dashed ${isLight ? "border-black/10" : "border-white/10"} items-center`}
              >
                <Text
                  className={`${subTextColor} text-[10px] font-bold text-center`}
                >
                  {t("wallets.no_accessible")}
                </Text>
              </View>
            ) : (
              sharedWallets.map((item) => (
                <GlassCard
                  key={item.id}
                  intensity={25}
                  className="p-4 mb-3 border-blue-500/10"
                  borderRadius={20}
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center gap-3">
                      <View className="w-10 h-10 rounded-xl bg-blue-500/10 items-center justify-center">
                        <Share2 size={18} color="#3B82F6" />
                      </View>
                      <View>
                        <Text className={`${textColor} font-bold text-sm`}>
                          {item.name}
                        </Text>
                        <Text className={`${subTextColor} text-[9px]`}>
                          {t("wallets.owner", { email: item.ownerEmail })}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() =>
                        confirmLeaveWallet(item.id, item.ownerEmail)
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-500/10 border border-slate-500/20"
                    >
                      <Text className="text-slate-400 text-[10px] font-black uppercase">
                        {t("wallets.leave_btn")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </GlassCard>
              ))
            )}
          </View>

          <View className="h-10" />
        </ScrollView>
      </View>

      <Dialog
        visible={dialogConfig.visible}
        onClose={() => setDialogConfig({ ...dialogConfig, visible: false })}
        onConfirm={handleConfirmAction}
        title={
          dialogConfig.type === "remove"
            ? t("wallets.remove_member_title")
            : t("wallets.leave_wallet_title")
        }
        description={
          dialogConfig.type === "remove"
            ? t("wallets.remove_member_desc", {
                email: dialogConfig.targetEmail,
              })
            : t("wallets.leave_wallet_desc", {
                email: dialogConfig.targetEmail,
              })
        }
        confirmLabel={
          dialogConfig.type === "remove"
            ? t("common.delete")
            : t("wallets.leave_btn")
        }
        isDanger={true}
        icon={dialogConfig.type === "remove" ? UserMinus : LogOut}
      />
    </ImageBackground>
  );
}

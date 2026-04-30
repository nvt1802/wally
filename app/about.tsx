import { AppFeatures } from "@/components/settings/AppFeatures";
import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Linking from "expo-linking";
import { Stack, useRouter } from "expo-router";
import { FontAwesome5 } from "@expo/vector-icons";
import {
  ChevronLeft,
  Globe,
  Heart,
  Mail,
  ShieldCheck,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import {
  Image,
  ImageBackground,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AboutScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { appTheme } = useSettingsStore();
  const { textColor, subTextColor, isLight } = useThemeColors();

  const appVersion = process.env.EXPO_PUBLIC_APP_VERSION || "1.5.0";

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
                {t("about.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
              >
                {t("about.subtitle")}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-6"
          showsVerticalScrollIndicator={false}
        >
          {/* App Branding */}
          <View className="items-center py-8">
            <GlassCard
              intensity={isLight ? 60 : 30}
              className="w-24 h-24 items-center justify-center mb-4 overflow-hidden"
              borderRadius={28}
            >
              <Image
                source={require("../assets/images/icon.jpg")}
                className="w-24 h-24"
                resizeMode="cover"
              />
            </GlassCard>
            <Text
              className={`${textColor} text-3xl font-black tracking-tighter`}
            >
              Wally
            </Text>
            <Text
              className={`${subTextColor} text-xs font-bold uppercase tracking-[4px] mt-1`}
            >
              Smart Finance
            </Text>
            <View className="mt-3 px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full">
              <Text className="text-blue-500 text-[10px] font-black uppercase">
                Version {appVersion}
              </Text>
            </View>
          </View>

          {/* Description */}
          <GlassCard
            intensity={isLight ? 60 : 20}
            className="p-6 mb-8"
            borderRadius={32}
          >
            <Text className={`${textColor} text-base font-bold mb-3`}>
              {t("about.about_project_title")}
            </Text>
            <Text className={`${subTextColor} text-sm leading-6`}>
              {t("about.about_project_desc")}
            </Text>
          </GlassCard>

          {/* Core Features */}
          <View className="mb-4 flex-row items-center gap-2 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            >
              {t("about.top_features")}
            </Text>
          </View>

          <GlassCard
            intensity={isLight ? 50 : 15}
            className="p-6 mb-8"
            borderRadius={32}
          >
            <AppFeatures textColor={textColor} subTextColor={subTextColor} />
          </GlassCard>

          {/* Security Commitment */}
          <View className="mb-4 flex-row items-center gap-2 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            >
              {t("about.security_title")}
            </Text>
          </View>

          <GlassCard
            intensity={isLight ? 50 : 15}
            className="p-6 mb-8 flex-row items-center gap-4"
            borderRadius={32}
          >
            <View className="w-12 h-12 rounded-2xl bg-green-500/10 items-center justify-center">
              <ShieldCheck size={24} color="#10B981" />
            </View>
            <View className="flex-1">
              <Text className={`${textColor} text-sm font-black`}>
                {t("about.data_ownership_title")}
              </Text>
              <Text className={`${subTextColor} text-[11px] mt-1`}>
                {t("about.data_ownership_desc")}
              </Text>
            </View>
          </GlassCard>

          {/* Connect */}
          <View className="mb-4 flex-row items-center gap-2 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-pink-500" />
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            >
              {t("about.connect_with_us")}
            </Text>
          </View>

          <View className="flex-row gap-4 mb-10">
            <TouchableOpacity
              onPress={() =>
                Linking.openURL(process.env.EXPO_PUBLIC_FACEBOOK_URL || "")
              }
              className={`flex-1 h-14 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border border-white/5`}
            >
              <FontAwesome5
                name="facebook"
                size={20}
                color={isLight ? "#0F172A" : "white"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                Linking.openURL(process.env.EXPO_PUBLIC_WEBSITE_URL || "")
              }
              className={`flex-1 h-14 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border border-white/5`}
            >
              <Globe size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                Linking.openURL(
                  `mailto:${process.env.EXPO_PUBLIC_CONTACT_EMAIL}`,
                )
              }
              className={`flex-1 h-14 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border border-white/5`}
            >
              <Mail size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="items-center pb-12">
            <View className="flex-row items-center gap-1">
              <Text className={`${subTextColor} text-[10px] font-bold`}>
                {t("about.footer_made_with")}
              </Text>
              <Heart size={10} color="#EF4444" fill="#EF4444" />
              <Text className={`${subTextColor} text-[10px] font-bold`}>
                {t("about.footer_for_everyone")}
              </Text>
            </View>
            <Text className={`${subTextColor} text-[9px] mt-1 opacity-50`}>
              © 2026 Wally Smart Finance
            </Text>
          </View>

          <View className="h-10" />
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

import { AppFeatures } from "@/components/settings/AppFeatures";
import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import { Stack, useRouter } from "expo-router";
import {
  ChevronLeft,
  Globe,
  Heart,
  Mail,
  RefreshCw,
  Scan,
  Share2,
  ShieldCheck,
  Users,
} from "lucide-react-native";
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
                Thông tin
              </Text>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
              >
                Về ứng dụng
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

          {/* What's New Section */}
          <View className="mb-4 flex-row items-center gap-2 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            >
              Có gì mới trong v{appVersion}
            </Text>
          </View>

          <GlassCard
            intensity={isLight ? 60 : 25}
            className="p-6 mb-8 border border-amber-500/20"
            borderRadius={32}
          >
            <View className="gap-6">
              <View className="flex-row gap-4 items-start">
                <View className="w-10 h-10 rounded-2xl bg-indigo-500/20 items-center justify-center">
                  <Scan size={18} color="#6366F1" />
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} text-sm font-black`}>
                    Quét hóa đơn AI
                  </Text>
                  <Text className={`${subTextColor} text-[11px] leading-4`}>
                    Trích xuất thông tin tự động từ ảnh chụp hóa đơn cực nhanh
                    và chính xác với Gemini AI.
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-4 items-start">
                <View className="w-10 h-10 rounded-2xl bg-purple-500/20 items-center justify-center">
                  <Users size={18} color="#A855F7" />
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} text-sm font-black`}>
                    Ví dùng chung
                  </Text>
                  <Text className={`${subTextColor} text-[11px] leading-4`}>
                    Cùng gia đình và người thân quản lý tài chính chung với tính
                    năng đồng bộ thời gian thực.
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-4 items-start">
                <View className="w-10 h-10 rounded-2xl bg-blue-500/20 items-center justify-center">
                  <RefreshCw size={18} color="#3B82F6" />
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} text-sm font-black`}>
                    Giao dịch định kỳ
                  </Text>
                  <Text className={`${subTextColor} text-[11px] leading-4`}>
                    Tự động hóa các hóa đơn, subscriptions hàng tháng một cách
                    chính xác và tiện lợi.
                  </Text>
                </View>
              </View>
            </View>
          </GlassCard>

          {/* Description */}
          <GlassCard
            intensity={isLight ? 60 : 20}
            className="p-6 mb-8"
            borderRadius={32}
          >
            <Text className={`${textColor} text-base font-bold mb-3`}>
              Về dự án
            </Text>
            <Text className={`${subTextColor} text-sm leading-6`}>
              Wally là một trợ lý tài chính cá nhân hiện đại, được thiết kế để
              giúp bạn làm chủ dòng tiền một cách thông minh và hiệu quả nhất.
              Với sự kết hợp giữa thiết kế Glassmorphism sang trọng và sức mạnh
              của trí tuệ nhân tạo (AI).
            </Text>
          </GlassCard>

          {/* Core Features */}
          <View className="mb-4 flex-row items-center gap-2 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            >
              Tính năng nổi bật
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
              Bảo mật & Quyền riêng tư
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
                Dữ liệu là của bạn
              </Text>
              <Text className={`${subTextColor} text-[11px] mt-1`}>
                Wally ưu tiên lưu trữ dữ liệu offline và hỗ trợ sao lưu cloud cá
                nhân. Chúng tôi không bao giờ bán dữ liệu của bạn.
              </Text>
            </View>
          </GlassCard>

          {/* Connect */}
          <View className="mb-4 flex-row items-center gap-2 ml-1">
            <View className="w-1.5 h-1.5 rounded-full bg-pink-500" />
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest`}
            >
              Kết nối với chúng tôi
            </Text>
          </View>

          <View className="flex-row gap-4 mb-10">
            <TouchableOpacity
              className={`flex-1 h-14 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border border-white/5`}
            >
              <Globe size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 h-14 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border border-white/5`}
            >
              <Share2 size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 h-14 rounded-2xl ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center border border-white/5`}
            >
              <Mail size={20} color={isLight ? "#0F172A" : "white"} />
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="items-center pb-12">
            <View className="flex-row items-center gap-1">
              <Text className={`${subTextColor} text-[10px] font-bold`}>
                Made with
              </Text>
              <Heart size={10} color="#EF4444" fill="#EF4444" />
              <Text className={`${subTextColor} text-[10px] font-bold`}>
                for everyone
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

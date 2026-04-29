import React from "react";
import { View, Text, ScrollView } from "react-native";
import { Dialog } from "@/components/ui/Dialog";
import { AppFeatures } from "../AppFeatures";
import { RefreshCw, Zap, Layout, Sparkles, Info } from "lucide-react-native";

interface InfoDialogsProps {
  aboutVisible: boolean;
  onCloseAbout: () => void;
  versionVisible: boolean;
  onCloseVersion: () => void;
  appVersion: string;
  themeProps: {
    textColor: string;
    subTextColor: string;
  };
}

export const InfoDialogs: React.FC<InfoDialogsProps> = ({
  aboutVisible,
  onCloseAbout,
  versionVisible,
  onCloseVersion,
  appVersion,
  themeProps,
}) => {
  const { textColor, subTextColor } = themeProps;

  return (
    <>
      {/* Version Features Dialog */}
      <Dialog
        visible={versionVisible}
        onClose={onCloseVersion}
        onConfirm={onCloseVersion}
        title={`Wally v${appVersion}`}
        isDanger={false}
        hideCancel={true}
        confirmLabel="Tuyệt vời"
        icon={Sparkles}
        description={
          <View className="gap-5">
            <Text className={`${subTextColor} text-sm text-center mb-1`}>
              Phiên bản {appVersion} mang đến khả năng
              làm chủ dữ liệu tuyệt vời hơn bao giờ hết!
            </Text>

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

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-amber-500/20 items-center justify-center">
                <Zap size={18} color="#F59E0B" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Phân loại thông minh
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Tự động gợi ý danh mục dựa trên thói quen và từ khóa, giúp nhập
                  liệu nhanh hơn 3 lần.
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-purple-500/20 items-center justify-center">
                <Layout size={18} color="#8B5CF6" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Giao diện Glassmorphism
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Trải nghiệm thiết kế cao cấp, mượt mà và trực quan hơn bao giờ
                  hết trên mọi nền tảng.
                </Text>
              </View>
            </View>
          </View>
        }
      />

      {/* About Wally Dialog */}
      <Dialog
        visible={aboutVisible}
        onClose={onCloseAbout}
        onConfirm={onCloseAbout}
        title="Thông tin về ứng dụng"
        isDanger={false}
        hideCancel={true}
        confirmLabel="Đã hiểu"
        icon={Info}
        description={
          <ScrollView
            style={{ maxHeight: 400 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-6 pb-4">
              <Text className={`${subTextColor} text-sm text-center mb-2`}>
                Wally là trợ lý tài chính cá nhân toàn diện, giúp bạn làm chủ
                dòng tiền một cách thông minh và hiệu quả.
              </Text>

              <AppFeatures
                textColor={textColor}
                subTextColor={subTextColor}
              />
            </View>
          </ScrollView>
        }
      />
    </>
  );
};

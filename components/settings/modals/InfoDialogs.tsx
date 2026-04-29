import React from "react";
import { View, Text, ScrollView } from "react-native";
import { Dialog } from "@/components/ui/Dialog";
import { AppFeatures } from "../AppFeatures";
import { FileText, Database, PieChart, Sparkles, Info } from "lucide-react-native";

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
                <FileText size={18} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Xuất file CSV/Excel
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Xuất toàn bộ giao dịch ra tệp tin để quản lý bằng Excel hoặc
                  Google Sheets.
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-green-500/20 items-center justify-center">
                <Database size={18} color="#10B981" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Sao lưu & Khôi phục
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Hỗ trợ sao lưu ra tệp .db và khôi phục dữ liệu linh hoạt mà
                  không cần Internet.
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-purple-500/20 items-center justify-center">
                <PieChart size={18} color="#8B5CF6" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  Báo cáo & Mục tiêu
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  Cải thiện độ chính xác của dự báo tài chính và theo dõi tiết
                  kiệm.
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

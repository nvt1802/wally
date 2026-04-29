import React from "react";
import { View, Text } from "react-native";
import {
  Wallet,
  FileText,
  Database,
  Cloud,
  PieChart,
  Target,
  ShieldCheck,
  RefreshCw,
  Zap,
  Scan,
  Users,
} from "lucide-react-native";

interface AppFeaturesProps {
  textColor: string;
  subTextColor: string;
}

const features = [
  {
    icon: Wallet,
    title: "Quản lý thu chi",
    desc: "Ghi chép giao dịch nhanh chóng, phân loại thông minh.",
    color: "#3B82F6",
  },
  {
    icon: FileText,
    title: "Xuất dữ liệu",
    desc: "Xuất báo cáo CSV/Excel chuyên nghiệp để quản lý.",
    color: "#10B981",
  },
  {
    icon: Database,
    title: "Sao lưu & Khôi phục",
    desc: "Bảo vệ dữ liệu với tính năng sao lưu tệp tin .db.",
    color: "#F59E0B",
  },
  {
    icon: Cloud,
    title: "Đồng bộ Cloud",
    desc: "Sao lưu và đồng bộ dữ liệu an toàn trên mọi thiết bị.",
    color: "#10B981",
  },
  {
    icon: PieChart,
    title: "Báo cáo chuyên sâu",
    desc: "Phân tích biểu đồ và dự báo tài chính thông minh.",
    color: "#EC4899",
  },
  {
    icon: Target,
    title: "Mục tiêu tiết kiệm",
    desc: "Lập kế hoạch và theo dõi tiến độ cho các dự định lớn.",
    color: "#F59E0B",
  },
  {
    icon: ShieldCheck,
    title: "Bảo mật mã PIN",
    desc: "Bảo vệ dữ liệu cá nhân của bạn tuyệt đối an toàn.",
    color: "#8B5CF6",
  },
  {
    icon: RefreshCw,
    title: "Giao dịch định kỳ",
    desc: "Tự động hóa các hóa đơn và gói đăng ký (Subscriptions).",
    color: "#3B82F6",
  },
  {
    icon: Scan,
    title: "Quét hóa đơn AI",
    desc: "Tự động trích xuất thông tin từ ảnh chụp hóa đơn bằng Gemini AI.",
    color: "#6366F1",
  },
  {
    icon: Users,
    title: "Ví dùng chung",
    desc: "Cùng người thân quản lý tài chính với tính năng đồng bộ nhóm.",
    color: "#A855F7",
  },
  {
    icon: Zap,
    title: "Phân loại AI",
    desc: "Gợi ý danh mục thông minh dựa trên nội dung ghi chú.",
    color: "#F59E0B",
  },
];

export const AppFeatures: React.FC<AppFeaturesProps> = ({
  textColor,
  subTextColor,
}) => {
  return (
    <View className="gap-4">
      {features.map((item, index) => (
        <View key={index} className="flex-row gap-4 items-start">
          <View
            className="w-8 h-8 rounded-xl items-center justify-center"
            style={{ backgroundColor: item.color + "15" }}
          >
            <item.icon size={16} color={item.color} />
          </View>
          <View className="flex-1">
            <Text className={`${textColor} text-sm font-black`}>
              {item.title}
            </Text>
            <Text className={`${subTextColor} text-[11px]`}>
              {item.desc}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

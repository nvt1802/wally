import { GlassCard } from "@/components/ui/GlassCard";
import {
  ChevronRight,
  Database,
  Download,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react-native";
import React from "react";
import { Animated, Modal, Text, TouchableOpacity, View } from "react-native";

interface DataManagementModalProps {
  visible: boolean;
  onClose: () => void;
  dbSize: string;
  isExporting: boolean;
  isBackingUp: boolean;
  isRestoring: boolean;
  onExport: () => void;
  onBackup: () => void;
  onRestore: () => void;
  onReset: () => void;
  panResponder: any;
  pan: Animated.ValueXY;
  themeProps: {
    textColor: string;
    subTextColor: string;
    iconColor: string;
    isLight: boolean;
    borderColor: string;
    overlayClass: string;
    background: string;
  };
}

export const DataManagementModal: React.FC<DataManagementModalProps> = ({
  visible,
  onClose,
  dbSize,
  isExporting,
  isBackingUp,
  isRestoring,
  onExport,
  onBackup,
  onRestore,
  onReset,
  panResponder,
  pan,
  themeProps,
}) => {
  const {
    textColor,
    subTextColor,
    iconColor,
    isLight,
    borderColor,
    overlayClass,
    background,
  } = themeProps;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className={`flex-1 justify-end ${overlayClass}`}>
        <Animated.View
          {...panResponder.panHandlers}
          className={`w-full p-8 pt-4 rounded-t-[40px] border-t ${borderColor} overflow-hidden`}
          style={{
            transform: [{ translateY: pan.y }],
            backgroundColor: background,
          }}
        >
          {/* Drawer Handle */}
          <View className="items-center mb-6">
            <View
              className={`w-12 h-1.5 ${isLight ? "bg-black/10" : "bg-white/20"} rounded-full`}
            />
          </View>

          <View className="flex-row justify-between items-center mb-6">
            <Text
              style={{ color: isLight ? textColor : "#FFFFFF" }}
              className="text-xl font-extrabold"
            >
              Quản lý dữ liệu
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className={`w-10 h-10 rounded-full items-center justify-center ${isLight ? "bg-black/5" : "bg-white/10"}`}
            >
              <X size={20} color={isLight ? iconColor : "#FFFFFF"} />
            </TouchableOpacity>
          </View>

          <View className="mb-8">
            <Text
              style={{
                color: isLight ? subTextColor : "rgba(255,255,255,0.6)",
              }}
              className="text-[10px] font-black tracking-widest uppercase mb-4 ml-1"
            >
              Lưu trữ hiện tại
            </Text>
            <GlassCard
              className="p-4"
              intensity={isLight ? 40 : 25}
              borderRadius={20}
            >
              <View className="flex-row items-center">
                <View className="w-12 h-12 rounded-2xl bg-green-500/20 items-center justify-center mr-4">
                  <Database size={24} color="#10B981" />
                </View>
                <View className="flex-1">
                  <Text
                    style={{ color: isLight ? textColor : "#FFFFFF" }}
                    className="font-bold text-base"
                  >
                    Cơ sở dữ liệu SQLite
                  </Text>
                  <Text
                    style={{
                      color: isLight ? subTextColor : "rgba(255,255,255,0.5)",
                    }}
                    className="text-xs"
                  >
                    Giao dịch, danh mục & tài khoản
                  </Text>
                </View>
                <View className="items-end">
                  <Text
                    style={{ color: isLight ? textColor : "#FFFFFF" }}
                    className="font-black text-lg"
                  >
                    {dbSize.split(" ")[0]}
                  </Text>
                  <Text
                    style={{
                      color: isLight ? subTextColor : "rgba(255,255,255,0.5)",
                    }}
                    className="text-[10px] font-bold"
                  >
                    {dbSize.split(" ")[1]}
                  </Text>
                </View>
              </View>
            </GlassCard>
          </View>

          <View className="mb-6">
            <Text
              style={{
                color: isLight ? subTextColor : "rgba(255,255,255,0.6)",
              }}
              className="text-[10px] font-black tracking-widest uppercase mb-4 ml-1"
            >
              Xuất dữ liệu & Sao lưu
            </Text>

            <View className="gap-3">
              <TouchableOpacity
                onPress={onExport}
                disabled={isExporting}
                activeOpacity={0.7}
                className={`flex-row items-center p-4 ${isLight ? "bg-blue-500/5" : "bg-blue-500/10"} rounded-[20px] border ${isLight ? "border-blue-500/10" : "border-blue-500/20"}`}
              >
                <View className="w-10 h-10 rounded-xl bg-blue-500/20 items-center justify-center mr-4">
                  <FileText size={20} color="#3B82F6" />
                </View>
                <View className="flex-1">
                  <Text className={`${textColor} font-bold text-sm`}>
                    Xuất báo cáo CSV
                  </Text>
                  <Text className={`${subTextColor} text-[10px]`}>
                    Dùng cho Excel, Google Sheets...
                  </Text>
                </View>
                {isExporting && (
                  <RefreshCw
                    size={16}
                    color="#3B82F6"
                    className="animate-spin"
                  />
                )}
              </TouchableOpacity>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={onBackup}
                  disabled={isBackingUp}
                  activeOpacity={0.7}
                  className={`flex-1 flex-row items-center p-4 ${isLight ? "bg-green-500/5" : "bg-green-500/10"} rounded-[20px] border ${isLight ? "border-green-500/10" : "border-green-500/20"}`}
                >
                  <View className="w-10 h-10 rounded-xl bg-green-500/20 items-center justify-center mr-3">
                    <Download size={20} color="#10B981" />
                  </View>
                  <View className="flex-1">
                    <Text className={`${textColor} font-bold text-xs`}>
                      Sao lưu
                    </Text>
                    <Text className={`${subTextColor} text-[9px]`}>
                      Lưu file .db
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={onRestore}
                  disabled={isRestoring}
                  activeOpacity={0.7}
                  className={`flex-1 flex-row items-center p-4 ${isLight ? "bg-orange-500/5" : "bg-orange-500/10"} rounded-[20px] border ${isLight ? "border-orange-500/10" : "border-orange-500/20"}`}
                >
                  <View className="w-10 h-10 rounded-xl bg-orange-500/20 items-center justify-center mr-3">
                    <Upload size={20} color="#F59E0B" />
                  </View>
                  <View className="flex-1">
                    <Text className={`${textColor} font-bold text-xs`}>
                      Khôi phục
                    </Text>
                    <Text className={`${subTextColor} text-[9px]`}>
                      Từ file .db
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View className="mb-6">
            <Text
              style={{
                color: isLight ? subTextColor : "rgba(255,255,255,0.6)",
              }}
              className="text-[10px] font-black tracking-widest uppercase mb-4 ml-1"
            >
              Tùy chọn nguy hiểm
            </Text>

            <TouchableOpacity
              onPress={onReset}
              activeOpacity={0.7}
              className="flex-row items-center p-5 bg-red-500/10 rounded-[24px] border border-red-500/20"
            >
              <View className="w-12 h-12 rounded-2xl bg-red-500/20 items-center justify-center mr-4">
                <Trash2 size={24} color="#EF4444" />
              </View>
              <View className="flex-1">
                <Text className="text-red-500 font-bold text-base">
                  Xóa toàn bộ dữ liệu
                </Text>
                <Text className="text-red-500/60 text-xs mt-0.5">
                  Xóa vĩnh viễn tất cả thông tin trên máy
                </Text>
              </View>
              <View className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center">
                <ChevronRight size={18} color="#EF4444" />
              </View>
            </TouchableOpacity>
          </View>

          <View className="h-10" />
        </Animated.View>
      </View>
    </Modal>
  );
};

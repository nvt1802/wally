import { Trash2, CheckCircle2, AlertCircle, Info, LucideIcon } from "lucide-react-native";
import React from "react";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface DialogProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string | React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  isLoading?: boolean;
  icon?: LucideIcon;
  hideCancel?: boolean;
}

export function Dialog({
  visible,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy bỏ",
  isDanger = true,
  isLoading = false,
  icon: Icon,
  hideCancel = false,
}: DialogProps) {
  const DefaultIcon = isDanger ? Trash2 : CheckCircle2;
  const FinalIcon = Icon || DefaultIcon;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center items-center bg-black/80 px-10">
        <View className="w-full p-8 bg-[#1A1A1A] rounded-[32px] border border-white/10 items-center">
          <View 
            className={`w-16 h-16 rounded-full items-center justify-center mb-6 ${isDanger ? 'bg-red-500/10' : 'bg-blue-500/10'}`}
          >
            <FinalIcon size={32} color={isDanger ? "#EF4444" : "#5B7FFF"} />
          </View>

          <Text className="text-white text-xl font-black mb-2 text-center">
            {title}
          </Text>
          
          <View className="mb-8">
            {typeof description === 'string' ? (
              <Text className="text-white/40 text-sm text-center leading-5">
                {description}
              </Text>
            ) : (
              description
            )}
          </View>

          <View className="flex-row gap-4 w-full">
            {!hideCancel && (
              <TouchableOpacity
                onPress={onClose}
                className="flex-1 py-4 items-center justify-center rounded-2xl bg-white/5"
              >
                <Text className="text-white/60 font-bold">{cancelLabel}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={onConfirm}
              disabled={isLoading}
              className={`rounded-2xl py-4 items-center justify-center ${hideCancel ? 'w-full bg-blue-500' : 'flex-[2] ' + (isDanger ? 'bg-red-500' : 'bg-blue-500')}`}
            >
              <Text className="text-white font-black">
                {isLoading ? "Đang xử lý..." : confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

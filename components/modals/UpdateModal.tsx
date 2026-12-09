import { GlassCard } from "@/components/ui/GlassCard";
import {
  startUpdate,
  UpdateConfig,
  UpdateStatus,
} from "@/services/UpdateService";
import { useThemeColors } from "@/utils/theme";
import { LinearGradient } from "expo-linear-gradient";
import { Download, Rocket, X } from "lucide-react-native";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Text, TouchableOpacity, View } from "react-native";

interface UpdateModalProps {
  visible: boolean;
  config: UpdateConfig;
  onClose: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  visible,
  config,
  onClose,
}) => {
  const { t } = useTranslation();
  const { textColor, subTextColor, isLight } = useThemeColors();
  const [isDownloading, setIsDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<UpdateStatus>("downloading");

  const closeIconColor = isLight ? "#0F172A" : "#FFFFFF";

  const handleUpdate = async () => {
    try {
      setIsDownloading(true);
      setProgress(0);
      setStatus("downloading");
      await startUpdate(
        config.updateUrl,
        (p) => setProgress(p),
        (s) => setStatus(s),
      );
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View className="flex-1 bg-black/60 items-center justify-center p-6">
        <GlassCard className="w-full p-0 overflow-hidden" borderRadius={32}>
          <LinearGradient
            colors={isLight ? ["#F0F9FF", "#FFFFFF"] : ["#1E3A8A20", "#000000"]}
            className="p-6"
          >
            {!config.isForceUpdate && !isDownloading && (
              <TouchableOpacity
                onPress={onClose}
                className="absolute right-4 top-4 w-8 h-8 rounded-full bg-black/5 items-center justify-center z-10"
              >
                <X size={18} color={closeIconColor} opacity={0.5} />
              </TouchableOpacity>
            )}

            <View className="items-center mb-6">
              <View className="w-16 h-16 rounded-3xl bg-blue-500 items-center justify-center shadow-xl shadow-blue-500/50 mb-4">
                <Rocket size={32} color="white" strokeWidth={2.5} />
              </View>
              <Text className={`${textColor} text-2xl font-black text-center`}>
                {t("updates.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px] mt-1 opacity-60`}
              >
                {t("updates.subtitle", { version: config.latestVersion })}
              </Text>
            </View>

            <View className="bg-black/5 rounded-2xl p-4 mb-6 border border-black/5">
              <Text className={`${textColor} text-sm font-bold mb-2`}>
                {t("updates.whats_new")}
              </Text>
              <Text className={`${subTextColor} text-xs leading-5`}>
                {config.releaseNotes || t("updates.default_notes")}
              </Text>
            </View>

            {isDownloading ? (
              <View>
                <View className="flex-row justify-between mb-2 px-1">
                  <Text
                    className={`${subTextColor} text-[10px] font-black uppercase`}
                  >
                    {status === "installing"
                      ? t("updates.installing")
                      : t("updates.downloading")}
                  </Text>
                  <Text className={`${textColor} text-[10px] font-black`}>
                    {(progress * 100).toFixed(0)}%
                  </Text>
                </View>
                <View className="h-2 w-full bg-black/5 rounded-full overflow-hidden p-[1px]">
                  <LinearGradient
                    colors={["#3B82F6", "#2563EB"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    className="h-full rounded-full"
                    style={{ width: `${Math.max(5, progress * 100)}%` }}
                  />
                </View>
              </View>
            ) : (
              <View className="flex-row gap-3">
                {!config.isForceUpdate && (
                  <TouchableOpacity
                    onPress={onClose}
                    className="flex-1 py-4 rounded-2xl bg-black/5 items-center justify-center border border-black/5"
                  >
                    <Text className={`${textColor} font-bold`}>
                      {t("updates.later")}
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={handleUpdate}
                  className="flex-[2] py-4 rounded-2xl bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/30"
                >
                  <View className="flex-row items-center gap-2">
                    <Download size={18} color="white" strokeWidth={2.5} />
                    <Text className="text-white font-black">
                      {t("updates.update_now")}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </LinearGradient>
        </GlassCard>
      </View>
    </Modal>
  );
};

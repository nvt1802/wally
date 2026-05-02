import { Dialog } from "@/components/ui/Dialog";
import {
  Fingerprint,
  Info,
  Languages,
  RefreshCw,
  Scan,
  Sparkles,
  Users,
  Zap,
} from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { AppFeatures } from "../AppFeatures";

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
  const { t } = useTranslation();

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
        confirmLabel={t("settings.awesome")}
        icon={Sparkles}
        description={
          <View className="gap-5">
            <Text className={`${subTextColor} text-sm text-center mb-1`}>
              {t("about.whats_new", { version: appVersion })}
            </Text>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-indigo-500/20 items-center justify-center">
                <Scan size={18} color="#6366F1" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  {t("about.feature_ocr_title")}
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  {t("about.feature_ocr_desc")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-purple-500/20 items-center justify-center">
                <Users size={18} color="#A855F7" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  {t("about.feature_shared_title")}
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  {t("about.feature_shared_desc")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-blue-500/20 items-center justify-center">
                <RefreshCw size={18} color="#3B82F6" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  {t("about.feature_recurring_title")}
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  {t("about.feature_recurring_desc")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-indigo-500/20 items-center justify-center">
                <Fingerprint size={18} color="#6366F1" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  {t("about.feature_biometric_title")}
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  {t("about.feature_biometric_desc")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-emerald-500/20 items-center justify-center">
                <Languages size={18} color="#10B981" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  {t("about.feature_i18n_title")}
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  {t("about.feature_i18n_desc")}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-4 items-start">
              <View className="w-10 h-10 rounded-2xl bg-amber-500/20 items-center justify-center">
                <Zap size={18} color="#F59E0B" />
              </View>
              <View className="flex-1">
                <Text className={`${textColor} text-sm font-black`}>
                  {t("about.feature_optimization_title")}
                </Text>
                <Text className={`${subTextColor} text-[11px] leading-4`}>
                  {t("about.feature_optimization_desc")}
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
        title={t("about.title")}
        isDanger={false}
        hideCancel={true}
        confirmLabel={t("settings.understood")}
        icon={Info}
        description={
          <ScrollView
            style={{ maxHeight: 400 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-6 pb-4">
              <Text className={`${subTextColor} text-sm text-center mb-2`}>
                {t("about.about_project_desc")}
              </Text>

              <AppFeatures textColor={textColor} subTextColor={subTextColor} />
            </View>
          </ScrollView>
        }
      />
    </>
  );
};

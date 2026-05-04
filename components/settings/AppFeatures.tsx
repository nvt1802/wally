import {
  Award,
  Cloud,
  Database,
  FileText,
  Fingerprint,
  Languages,
  PieChart,
  RefreshCw,
  Scan,
  ShieldCheck,
  Target,
  Users,
  Wallet,
  Zap,
  Palette,
  Brain,
  UserCircle,
  Mic,
  MapPin,
  ShoppingBag,
  HandCoins,
} from "lucide-react-native";
import React from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

interface AppFeaturesProps {
  textColor: string;
  subTextColor: string;
}

export const AppFeatures: React.FC<AppFeaturesProps> = ({
  textColor,
  subTextColor,
}) => {
  const { t } = useTranslation();

  const features = [
    {
      icon: Wallet,
      title: t("about.features.transactions_title"),
      desc: t("about.features.transactions_desc"),
      color: "#3B82F6",
    },
    {
      icon: FileText,
      title: t("about.features.export_title"),
      desc: t("about.features.export_desc"),
      color: "#10B981",
    },
    {
      icon: Database,
      title: t("about.features.backup_title"),
      desc: t("about.features.backup_desc"),
      color: "#F59E0B",
    },
    {
      icon: Cloud,
      title: t("about.features.cloud_title"),
      desc: t("about.features.cloud_desc"),
      color: "#10B981",
    },
    {
      icon: PieChart,
      title: t("about.features.reports_title"),
      desc: t("about.features.reports_desc"),
      color: "#EC4899",
    },
    {
      icon: Target,
      title: t("about.features.goals_title"),
      desc: t("about.features.goals_desc"),
      color: "#F59E0B",
    },
    {
      icon: ShieldCheck,
      title: t("about.features.security_title"),
      desc: t("about.features.security_desc"),
      color: "#8B5CF6",
    },
    {
      icon: RefreshCw,
      title: t("about.features.recurring_title"),
      desc: t("about.features.recurring_desc"),
      color: "#3B82F6",
    },
    {
      icon: Scan,
      title: t("about.features.ocr_title"),
      desc: t("about.features.ocr_desc"),
      color: "#6366F1",
    },
    {
      icon: Users,
      title: t("about.features.shared_title"),
      desc: t("about.features.shared_desc"),
      color: "#A855F7",
    },
    {
      icon: Zap,
      title: t("about.features.ai_category_title"),
      desc: t("about.features.ai_category_desc"),
      color: "#F59E0B",
    },
    {
      icon: Fingerprint,
      title: t("about.features.biometric_title"),
      desc: t("about.features.biometric_desc"),
      color: "#6366F1",
    },
    {
      icon: Languages,
      title: t("about.features.i18n_title"),
      desc: t("about.features.i18n_desc"),
      color: "#10B981",
    },
    {
      icon: Award,
      title: t("about.features.gamification_title"),
      desc: t("about.features.gamification_desc"),
      color: "#F59E0B",
    },
    {
      icon: Scan,
      title: t("about.features.widgets_title"),
      desc: t("about.features.widgets_desc"),
      color: "#6366F1",
    },
    {
      icon: UserCircle,
      title: t("about.features.identity_title"),
      desc: t("about.features.identity_desc"),
      color: "#F59E0B",
    },
    {
      icon: Brain,
      title: t("about.features.ai_forecast_title"),
      desc: t("about.features.ai_forecast_desc"),
      color: "#8B5CF6",
    },
    {
      icon: Palette,
      title: t("about.features.premium_themes_title"),
      desc: t("about.features.premium_themes_desc"),
      color: "#EC4899",
    },
    {
      icon: Brain,
      title: t("about.features.ai_models_title"),
      desc: t("about.features.ai_models_desc"),
      color: "#A855F7",
    },
    {
      icon: Mic,
      title: t("about.features.voice_entry_title"),
      desc: t("about.features.voice_entry_desc"),
      color: "#6366F1",
    },
    {
      icon: MapPin,
      title: t("about.features.location_reminder_title"),
      desc: t("about.features.location_reminder_desc"),
      color: "#F59E0B",
    },
    {
      icon: ShoppingBag,
      title: t("about.features.shopping_title"),
      desc: t("about.features.shopping_desc"),
      color: "#6366F1",
    },
    {
      icon: HandCoins,
      title: t("about.features.debts_title"),
      desc: t("about.features.debts_desc"),
      color: "#10B981",
    },
  ];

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
            <Text className={`${subTextColor} text-[11px]`}>{item.desc}</Text>
          </View>
        </View>
      ))}
    </View>
  );
};

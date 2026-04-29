import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { GlassCard } from '@/components/ui/GlassCard';
import { getIcon } from '@/utils/icons';
import { formatCurrency, getAccountTypeLabel } from '@/utils/format';
import { Account } from '@/types';
import { useThemeColors } from '@/utils/theme';
import { useSettingsStore } from '@/store/useSettingsStore';

interface AccountCardProps {
  account: Account;
  onPress: (account: Account) => void;
  isSmall?: boolean;
}

export const AccountCard: React.FC<AccountCardProps> = ({ account, onPress, isSmall }) => {
  const { textColor, subTextColor } = useThemeColors();
  const { hideBalance } = useSettingsStore();

  return (
    <GlassCard className={`${isSmall ? "mb-2" : "mb-4"} p-0`}>
      <TouchableOpacity
        className={`flex-row items-center ${isSmall ? "p-3" : "p-4"}`}
        onPress={() => onPress(account)}
      >
        <View
          className={`${isSmall ? "w-10 h-10" : "w-12 h-12"} rounded-2xl items-center justify-center mr-4`}
          style={{ backgroundColor: account.color + "10" }}
        >
          {getIcon(account.icon, isSmall ? 20 : 24, account.color)}
        </View>
        <View className="flex-1">
          <Text className={`${textColor} ${isSmall ? "text-sm" : "text-base"} font-bold mb-1`}>
            {account.name}
          </Text>
          <Text
            className={`${subTextColor} text-[10px] font-bold uppercase tracking-wider`}
          >
            {account.type === "savings" && account.bankName
              ? account.bankName
              : getAccountTypeLabel(account.type)}
            {account.type === "savings" && account.interestRate
              ? ` • ${account.interestRate}%`
              : ""}
            {account.type === "investment" && account.assetQuantity
              ? ` • ${account.assetQuantity} ${account.assetUnit}`
              : ""}
          </Text>
        </View>
        <View className="items-end">
          <Text className={`${textColor} ${isSmall ? "text-base" : "text-lg"} font-black`}>
            {formatCurrency(account.currentBalance, hideBalance)}
          </Text>
        </View>
      </TouchableOpacity>
    </GlassCard>
  );
};

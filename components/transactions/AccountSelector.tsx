import { useAuthStore } from "@/store/useAuthStore";
import { Account } from "@/types";
import { getIcon } from "@/utils/icons";
import * as Haptics from "expo-haptics";
import { ArrowRightLeft, CreditCard, Users } from "lucide-react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

interface AccountSelectorProps<T extends FieldValues> {
  control: Control<T>;
  accounts: Account[];
  transactionType: "expense" | "income" | "transfer";
  currentAccountId: string;
  textColor: string;
  isLight: boolean;
  errors: any;
}

export const AccountSelector = <T extends FieldValues>({
  control,
  accounts,
  transactionType,
  currentAccountId,
  textColor,
  isLight,
  errors = {},
}: AccountSelectorProps<T>) => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  return (
    <>
      {/* Source Account */}
      <View className="mb-5">
        <View className="flex-row items-center gap-2 mb-2.5">
          <CreditCard size={12} color="#3B82F6" />
          <Text
            className={`${textColor} text-[10px] font-black uppercase tracking-wider`}
          >
            {transactionType === "transfer"
              ? t("transactions.source")
              : t("transactions.account")}
          </Text>
        </View>

        <Controller
          control={control}
          name={"accountId" as Path<T>}
          render={({ field: { onChange, value } }) => {
            const consumerAccounts = accounts.filter(
              (acc) => !["savings", "investment", "asset"].includes(acc.type),
            );

            return (
              <View className="flex-row flex-wrap gap-1.5">
                {consumerAccounts.map((acc) => {
                  const isSelected = value === acc.id;
                  return (
                    <TouchableOpacity
                      key={acc.id}
                      onPress={() => {
                        Haptics.selectionAsync();
                        onChange(acc.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg border ${isSelected ? "border-blue-500 bg-blue-500/10" : "border-transparent bg-slate-100/20"}`}
                      style={
                        !isSelected
                          ? {
                              backgroundColor: isLight
                                ? "rgba(0,0,0,0.02)"
                                : "rgba(255,255,255,0.03)",
                            }
                          : {}
                      }
                    >
                      <View className="flex-row items-center gap-1.5">
                        {getIcon(
                          acc.icon,
                          11,
                          isSelected ? "#3B82F6" : acc.color,
                        )}
                        <Text
                          className={`text-[10px] font-black ${isSelected ? "text-blue-600" : textColor}`}
                        >
                          {acc.name}
                        </Text>
                        {acc.walletId &&
                          acc.ownerId &&
                          acc.ownerId !== user?.uid && (
                            <Users size={8} color="#60A5FA" />
                          )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            );
          }}
        />
        {errors?.accountId && (
          <Text className="text-red-500 text-[8px] font-bold uppercase mt-1">
            {String(errors.accountId.message)}
          </Text>
        )}
      </View>

      {/* Destination for Transfer */}
      {transactionType === "transfer" && (
        <View className="mb-5">
          <View className="flex-row items-center gap-2 mb-2.5">
            <ArrowRightLeft size={12} color="#F97316" />
            <Text
              className={`${textColor} text-[10px] font-black uppercase tracking-wider`}
            >
              {t("transactions.destination")}
            </Text>
          </View>
          <Controller
            control={control}
            name={"toAccountId" as Path<T>}
            render={({ field: { onChange, value } }) => (
              <View className="flex-row flex-wrap gap-1.5">
                {accounts
                  .filter(
                    (a) =>
                      a.id !== currentAccountId &&
                      !["savings", "investment", "asset"].includes(a.type),
                  )
                  .map((acc) => {
                    const isSelected = value === acc.id;
                    return (
                      <TouchableOpacity
                        key={acc.id}
                        onPress={() => {
                          Haptics.selectionAsync();
                          onChange(acc.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg border ${isSelected ? "border-orange-500 bg-orange-500/10" : "border-transparent bg-slate-100/20"}`}
                        style={
                          !isSelected
                            ? {
                                backgroundColor: isLight
                                  ? "rgba(0,0,0,0.02)"
                                  : "rgba(255,255,255,0.03)",
                              }
                            : {}
                        }
                      >
                        <View className="flex-row items-center gap-1.5">
                          {getIcon(
                            acc.icon,
                            11,
                            isSelected ? "#F97316" : acc.color,
                          )}
                          <Text
                            className={`text-[10px] font-black ${isSelected ? "text-orange-600" : textColor}`}
                          >
                            {acc.name}
                          </Text>
                          {acc.walletId &&
                            acc.ownerId &&
                            acc.ownerId !== user?.uid && (
                              <Users size={8} color="#60A5FA" />
                            )}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
              </View>
            )}
          />
          {errors?.toAccountId && (
            <Text className="text-red-500 text-[8px] font-bold uppercase mt-1">
              {String(errors.toAccountId.message)}
            </Text>
          )}
        </View>
      )}
    </>
  );
};

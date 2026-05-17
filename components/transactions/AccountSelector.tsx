import { useAuthStore } from "@/store/useAuthStore";
import { Account } from "@/types";
import { getIcon } from "@/utils/icons";
import * as Haptics from "expo-haptics";
import { Users } from "lucide-react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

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
        <View className="mb-3">
          <Text className="text-slate-400 dark:text-slate-500 text-[12px] font-bold">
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
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
                className="flex-row"
              >
                {consumerAccounts.map((acc) => {
                  const isSelected = value === acc.id;
                  return (
                    <TouchableOpacity
                      key={acc.id}
                      onPress={() => {
                        Haptics.selectionAsync();
                        onChange(acc.id);
                      }}
                      className={`px-4 py-2.5 rounded-2xl border mr-2 flex-row items-center gap-2 ${
                        isSelected
                          ? "border-purple-500 bg-purple-500/10 shadow-[0_0_10px_rgba(168,85,247,0.2)]"
                          : isLight
                            ? "border-black/10 bg-transparent"
                            : "border-white/10 bg-transparent"
                      }`}
                    >
                      {getIcon(
                        acc.icon,
                        14,
                        isSelected ? "#A855F7" : acc.color,
                      )}
                      <Text
                        className={`text-[12px] font-bold ${
                          isSelected ? "text-purple-500" : textColor
                        }`}
                      >
                        {acc.name}
                      </Text>
                      {acc.walletId &&
                        acc.ownerId &&
                        acc.ownerId !== user?.uid && (
                          <Users size={10} color="#60A5FA" />
                        )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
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
          <View className="mb-3">
            <Text className="text-slate-400 dark:text-slate-500 text-[12px] font-bold">
              {t("transactions.destination")}
            </Text>
          </View>
          <Controller
            control={control}
            name={"toAccountId" as Path<T>}
            render={({ field: { onChange, value } }) => (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
                className="flex-row"
              >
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
                        className={`px-4 py-2.5 rounded-2xl border mr-2 flex-row items-center gap-2 ${
                          isSelected
                            ? "border-orange-500 bg-orange-500/10 shadow-[0_0_10px_rgba(249,115,22,0.2)]"
                            : isLight
                              ? "border-black/10 bg-transparent"
                              : "border-white/10 bg-transparent"
                        }`}
                      >
                        {getIcon(
                          acc.icon,
                          14,
                          isSelected ? "#F97316" : acc.color,
                        )}
                        <Text
                          className={`text-[12px] font-bold ${
                            isSelected ? "text-orange-500" : textColor
                          }`}
                        >
                          {acc.name}
                        </Text>
                        {acc.walletId &&
                          acc.ownerId &&
                          acc.ownerId !== user?.uid && (
                            <Users size={10} color="#60A5FA" />
                          )}
                      </TouchableOpacity>
                    );
                  })}
              </ScrollView>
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

import { GlassCard } from "@/components/ui/GlassCard";
import { useTranslation } from "react-i18next";
import {
  Control,
  Controller,
  FieldErrors,
  FieldValues,
  Path,
} from "react-hook-form";
import { Text, TextInput, View } from "react-native";

interface AmountInputProps<T extends FieldValues> {
  control: Control<T>;
  errors: FieldErrors<T>;
  isLight: boolean;
  textColor: string;
  subTextColor: string;
  transactionType: "expense" | "income" | "transfer";
  noPadding?: boolean;
}

export const AmountInput = <T extends FieldValues>({
  control,
  isLight,
  textColor,
  subTextColor,
  transactionType,
  noPadding,
  errors = {},
}: AmountInputProps<T>) => {
  const { t } = useTranslation();
  const getTypeColor = (type: string) => {
    switch (type) {
      case "expense":
        return "#EF4444";
      case "income":
        return "#10B981";
      case "transfer":
        return "#3B82F6";
      default:
        return "#3B82F6";
    }
  };

  return (
    <View className={`${noPadding ? "" : "px-6"} mb-4`}>
      <GlassCard
        intensity={isLight ? 98 : 40}
        borderRadius={20}
        className="px-5 py-2.5 border-0 shadow-sm"
      >
        <View className="flex-row items-center justify-between">
          <Text
            className={`${subTextColor} text-[9px] font-black uppercase tracking-[1.5px]`}
          >
            {t("transactions.amount")}
          </Text>
          <Controller
            control={control}
            name={"amount" as Path<T>}
            render={({ field: { onChange, value } }) => {
              const displayValue = value
                ? value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                : "";
              return (
                <View className="flex-row items-center">
                  <TextInput
                    className={`${textColor} text-2xl font-black text-right mr-2`}
                    placeholder="0"
                    placeholderTextColor={
                      isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.1)"
                    }
                    keyboardType="numeric"
                    value={displayValue}
                    onChangeText={(text) => onChange(text.replace(/\D/g, ""))}
                    selectionColor={getTypeColor(transactionType)}
                    style={{ minWidth: 100 }}
                  />
                  <Text className="text-blue-500 text-[10px] font-black">
                    VND
                  </Text>
                </View>
              );
            }}
          />
        </View>
        {errors?.amount && (
          <Text className="text-red-500 text-[7px] font-bold uppercase mt-1 text-right">
            {String(errors.amount.message)}
          </Text>
        )}
      </GlassCard>
    </View>
  );
};

import { Category } from "@/types";
import { getIcon } from "@/utils/icons";
import * as Haptics from "expo-haptics";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from "react-native";

interface CategorySelectorProps<T extends FieldValues> {
  control: Control<T>;
  categories: Category[];
  transactionType: "expense" | "income" | "transfer";
  textColor: string;
  subTextColor: string;
  isLight: boolean;
  iconColor: string;
  errors: any;
}

export const CategorySelector = <T extends FieldValues>({
  control,
  categories,
  transactionType,
  textColor,
  subTextColor,
  isLight,
  iconColor,
  errors = {},
}: CategorySelectorProps<T>) => {
  const { t } = useTranslation();
  if (transactionType === "transfer") return null;

  const filteredCategories = categories.filter(
    (c) => c.type === transactionType,
  );

  return (
    <View className="mb-5">
      <View className="mb-3">
        <Text className="text-slate-400 dark:text-slate-500 text-[12px] font-bold">
          {t("transactions.category")}
        </Text>
      </View>
      <Controller
        control={control}
        name={"categoryId" as Path<T>}
        render={({ field: { onChange, value } }) => (
          <View className="flex-row flex-wrap justify-start">
            {filteredCategories.map((cat) => {
              const isSelected = value === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    onChange(cat.id);
                  }}
                  className="items-center mb-3"
                  style={{ width: "25%" }}
                >
                  <View
                    className={`w-11 h-11 rounded-2xl items-center justify-center mb-1.5 border ${
                      isSelected
                        ? "border-[#06B6D4] bg-[#06B6D4]/10 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                        : "border-transparent"
                    }`}
                    style={
                      !isSelected
                        ? {
                            backgroundColor: isLight
                              ? "rgba(0,0,0,0.03)"
                              : "rgba(255,255,255,0.04)",
                          }
                        : {}
                    }
                  >
                    {getIcon(
                      cat.icon || "HelpCircle",
                      20,
                      isSelected ? "#06B6D4" : cat.color || iconColor,
                    )}
                  </View>
                  <Text
                    numberOfLines={1}
                    className={`text-[9px] font-bold text-center w-full px-0.5 ${
                      isSelected ? "text-[#06B6D4]" : subTextColor
                    }`}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      />
      {errors?.categoryId && (
        <Text className="text-red-500 text-[8px] font-bold uppercase mt-1">
          {String(errors.categoryId.message)}
        </Text>
      )}
    </View>
  );
};

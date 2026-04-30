import { Category } from "@/types";
import { getIcon } from "@/utils/icons";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { Tag } from "lucide-react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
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
      <View className="flex-row items-center gap-2 mb-3">
        <Tag size={12} color="#A855F7" />
        <Text
          className={`${textColor} text-[10px] font-black uppercase tracking-wider`}
        >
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
                  style={{ width: "20%" }}
                >
                  <View
                    className={`w-9 h-9 rounded-xl items-center justify-center mb-1 border ${isSelected ? "border-purple-500 bg-purple-500/10" : "border-transparent"}`}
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
                      16,
                      isSelected ? "#A855F7" : cat.color || iconColor,
                    )}
                  </View>
                  <Text
                    numberOfLines={1}
                    className={`text-[7px] font-black uppercase text-center w-full px-0.5 ${isSelected ? "text-purple-600" : subTextColor}`}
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

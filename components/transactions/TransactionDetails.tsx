import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Calendar as CalendarIcon, StickyNote } from "lucide-react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface TransactionDetailsProps<T extends FieldValues> {
  control: Control<T>;
  isLight: boolean;
  textColor: string;
  onShowDatePicker: () => void;
}

export const TransactionDetails = <T extends FieldValues>({
  control,
  isLight,
  textColor,
  onShowDatePicker,
}: TransactionDetailsProps<T>) => {
  return (
    <View
      className={`p-4 rounded-[24px] ${isLight ? "bg-black/5" : "bg-white/5"} mb-6`}
    >
      <View className="gap-4">
        {/* Date */}
        <View>
          <View className="flex-row items-center gap-1.5 mb-2">
            <CalendarIcon size={10} color="#3B82F6" />
            <Text
              className={`${textColor} text-[8px] font-black uppercase tracking-wider`}
            >
              Ngày
            </Text>
          </View>
          <Controller
            control={control}
            name={"date" as Path<T>}
            render={({ field: { value } }) => (
              <TouchableOpacity
                activeOpacity={0.7}
                className={`py-2.5 px-3 rounded-xl border ${isLight ? "border-black/5 bg-white" : "border-white/10 bg-black/20"}`}
                onPress={onShowDatePicker}
              >
                <Text className={`${textColor} text-[11px] font-black`}>
                  {format(new Date(value), "dd/MM/yyyy", {
                    locale: vi,
                  })}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Note */}
        <View>
          <View className="flex-row items-center gap-1.5 mb-2">
            <StickyNote size={10} color="#10B981" />
            <Text
              className={`${textColor} text-[8px] font-black uppercase tracking-wider`}
            >
              Ghi chú
            </Text>
          </View>
          <Controller
            control={control}
            name={"note" as Path<T>}
            render={({ field: { onChange, value } }) => (
              <View
                className={`px-3 rounded-xl border ${isLight ? "border-black/5 bg-white" : "border-white/10 bg-black/20"}`}
              >
                <TextInput
                  className={`${textColor} text-[11px] font-bold h-10`}
                  placeholder="Mô tả chi tiết..."
                  placeholderTextColor={
                    isLight ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.3)"
                  }
                  value={value}
                  onChangeText={onChange}
                  multiline={false}
                  textAlignVertical="center"
                />
              </View>
            )}
          />
        </View>
      </View>
    </View>
  );
};

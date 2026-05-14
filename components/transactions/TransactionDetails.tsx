import { format } from "date-fns";
import { enUS, vi } from "date-fns/locale";
import { Calendar as CalendarIcon, StickyNote } from "lucide-react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface TransactionDetailsProps<T extends FieldValues> {
  control: Control<T>;
  isLight: boolean;
  textColor: string;
  onShowDatePicker: () => void;
  onNoteBlur?: (note: string) => void;
  errors: any;
}

export const TransactionDetails = <T extends FieldValues>({
  control,
  isLight,
  textColor,
  onShowDatePicker,
  onNoteBlur,
  errors = {},
}: TransactionDetailsProps<T>) => {
  const { t, i18n } = useTranslation();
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
              {t("transactions.date")}
            </Text>
          </View>
          <Controller
            control={control}
            name={"date" as Path<T>}
            render={({ field: { value } }) => (
              <TouchableOpacity
                activeOpacity={0.7}
                className={`py-2.5 px-3 rounded-xl border flex-row justify-between items-center ${isLight ? "border-black/5 bg-white" : "border-white/10 bg-black/20"}`}
                onPress={onShowDatePicker}
              >
                <Text className={`${textColor} text-[11px] font-black`}>
                  {format(new Date(value), "dd/MM/yyyy", {
                    locale: i18n.language === "vi" ? vi : enUS,
                  })}
                </Text>
                <View className="flex-row items-center gap-1.5">
                  <View
                    className={`w-[1px] h-3 ${isLight ? "bg-black/10" : "bg-white/10"}`}
                  />
                  <Text className={`${textColor} text-[11px] font-black`}>
                    {format(new Date(value), "HH:mm")}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />
          {errors?.date && (
            <Text className="text-red-500 text-[8px] font-bold uppercase mt-1">
              {String(errors.date.message)}
            </Text>
          )}
        </View>

        {/* Note */}
        <View>
          <View className="flex-row items-center gap-1.5 mb-2">
            <StickyNote size={10} color="#10B981" />
            <Text
              className={`${textColor} text-[8px] font-black uppercase tracking-wider`}
            >
              {t("transactions.note")}
            </Text>
          </View>
          <Controller
            control={control}
            name={"note" as Path<T>}
            render={({ field: { onChange, onBlur, value } }) => (
              <View
                className={`px-3 rounded-xl border ${isLight ? "border-black/5 bg-white" : "border-white/10 bg-black/20"}`}
              >
                <TextInput
                  className={`${textColor} text-[11px] font-bold h-10`}
                  placeholder={t("transactions.note_placeholder")}
                  placeholderTextColor={
                    isLight ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.3)"
                  }
                  value={value}
                  onChangeText={onChange}
                  onBlur={() => {
                    onBlur();
                    if (onNoteBlur) onNoteBlur(value);
                  }}
                  multiline={false}
                  textAlignVertical="center"
                />
              </View>
            )}
          />
        </View>

        {/* Recurring Toggle */}
        <View className="flex-row items-center justify-between mt-2 pt-4 border-t border-black/5 dark:border-white/5">
          <View className="flex-row items-center gap-2">
            <View
              className={`p-1.5 rounded-lg ${isLight ? "bg-blue-50" : "bg-blue-500/10"}`}
            >
              <CalendarIcon size={12} color="#3B82F6" />
            </View>
            <Text className={`${textColor} text-[11px] font-black`}>
              {t("transactions.recurring_setup")}
            </Text>
          </View>
          <Controller
            control={control}
            name={"isRecurring" as Path<T>}
            render={({ field: { onChange, value } }) => (
              <TouchableOpacity
                onPress={() => onChange(!value)}
                className={`w-10 h-5 rounded-full p-0.5 ${value ? "bg-blue-500" : isLight ? "bg-slate-200" : "bg-slate-700"}`}
              >
                <View
                  className={`w-4 h-4 rounded-full bg-white transition-all ${value ? "translate-x-5" : "translate-x-0"}`}
                />
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Frequency Selector (only if recurring is on) */}
        <Controller
          control={control}
          name={"isRecurring" as Path<T>}
          render={({ field: { value: isRecurring } }) =>
            isRecurring ? (
              <View className="flex-row gap-2 mt-2">
                {["daily", "weekly", "monthly", "yearly"].map((freq) => (
                  <Controller
                    key={freq}
                    control={control}
                    name={"frequency" as Path<T>}
                    render={({ field: { onChange, value: currentFreq } }) => (
                      <TouchableOpacity
                        onPress={() => onChange(freq)}
                        className={`flex-1 py-2 rounded-xl items-center border ${
                          currentFreq === freq
                            ? "border-blue-500 bg-blue-500/10"
                            : isLight
                              ? "border-black/5 bg-white"
                              : "border-white/10 bg-black/20"
                        }`}
                      >
                        <Text
                          className={`text-[9px] font-black uppercase ${
                            currentFreq === freq ? "text-blue-500" : textColor
                          }`}
                        >
                          {t(`transactions.${freq}`)}
                        </Text>
                      </TouchableOpacity>
                    )}
                  />
                ))}
              </View>
            ) : (
              <></>
            )
          }
        />
      </View>
    </View>
  );
};

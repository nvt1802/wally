import { format } from "date-fns";
import {
  BarChart2,
  Calendar as CalendarIcon,
  ChevronRight,
  StickyNote,
} from "lucide-react-native";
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
  const { t } = useTranslation();
  return (
    <View className="gap-5">
      {/* Date */}
      <View>
        <View className="mb-3">
          <Text className="text-slate-400 dark:text-slate-500 text-[12px] font-bold">
            {t("transactions.date")}
          </Text>
        </View>
        <Controller
          control={control}
          name={"date" as Path<T>}
          render={({ field: { value } }) => {
            const dateObj = new Date(value);
            const today = new Date();
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);

            let dateStr = "";
            if (dateObj.toDateString() === today.toDateString()) {
              dateStr = t("transactions.today", "Hôm nay");
            } else if (dateObj.toDateString() === yesterday.toDateString()) {
              dateStr = t("transactions.yesterday", "Hôm qua");
            } else {
              dateStr = format(dateObj, "dd/MM/yyyy");
            }
            const displayStr = `${dateStr}, ${format(dateObj, "HH:mm")}`;

            return (
              <TouchableOpacity
                activeOpacity={0.7}
                className={`py-3 px-4 rounded-2xl border flex-row justify-between items-center ${
                  isLight
                    ? "border-black/10 bg-black/5"
                    : "border-white/10 bg-white/5"
                }`}
                onPress={onShowDatePicker}
              >
                <View className="flex-row items-center gap-2.5">
                  <CalendarIcon size={16} color="#06B6D4" />
                  <Text className={`${textColor} text-[13px] font-bold`}>
                    {displayStr}
                  </Text>
                </View>
                <ChevronRight
                  size={16}
                  color={isLight ? "#94A3B8" : "#475569"}
                />
              </TouchableOpacity>
            );
          }}
        />
        {errors?.date && (
          <Text className="text-red-500 text-[8px] font-bold uppercase mt-1">
            {String(errors.date.message)}
          </Text>
        )}
      </View>

      {/* Note */}
      <View>
        <View className="mb-3">
          <Text className="text-slate-400 dark:text-slate-500 text-[12px] font-bold">
            {t("transactions.note")}
          </Text>
        </View>
        <Controller
          control={control}
          name={"note" as Path<T>}
          render={({ field: { onChange, onBlur, value } }) => (
            <View
              className={`px-4 rounded-2xl border flex-row items-center ${
                isLight
                  ? "border-black/10 bg-black/5"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <StickyNote size={16} color="#A855F7" className="mr-2.5" />
              <TextInput
                className={`${textColor} text-[13px] font-bold h-12 flex-1`}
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

      {/* Include in Report Toggle */}
      <View
        className={`flex-row items-center justify-between py-3 px-4 rounded-2xl border ${
          isLight ? "border-black/10 bg-black/5" : "border-white/10 bg-white/5"
        }`}
      >
        <View className="flex-row items-center gap-2.5">
          <BarChart2 size={16} color="#10B981" />
          <Text className={`${textColor} text-[13px] font-bold`}>
            {t("transactions.include_in_report")}
          </Text>
        </View>
        <Controller
          control={control}
          name={"includeInReport" as Path<T>}
          render={({ field: { onChange, value } }) => (
            <TouchableOpacity
              onPress={() => onChange(!value)}
              className={`w-10 h-5 rounded-full p-0.5 ${
                value
                  ? "bg-[#10B981]"
                  : isLight
                    ? "bg-slate-200"
                    : "bg-slate-700"
              }`}
            >
              <View
                className={`w-4 h-4 rounded-full bg-white transition-all ${
                  value ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Recurring Toggle */}
      <View
        className={`flex-row items-center justify-between py-3 px-4 rounded-2xl border ${
          isLight ? "border-black/10 bg-black/5" : "border-white/10 bg-white/5"
        }`}
      >
        <View className="flex-row items-center gap-2.5">
          <CalendarIcon size={16} color="#3B82F6" />
          <Text className={`${textColor} text-[13px] font-bold`}>
            {t("transactions.recurring_setup")}
          </Text>
        </View>
        <Controller
          control={control}
          name={"isRecurring" as Path<T>}
          render={({ field: { onChange, value } }) => (
            <TouchableOpacity
              onPress={() => onChange(!value)}
              className={`w-10 h-5 rounded-full p-0.5 ${
                value
                  ? "bg-[#06B6D4]"
                  : isLight
                    ? "bg-slate-200"
                    : "bg-slate-700"
              }`}
            >
              <View
                className={`w-4 h-4 rounded-full bg-white transition-all ${
                  value ? "translate-x-5" : "translate-x-0"
                }`}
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
            <View className="flex-row gap-2">
              {["daily", "weekly", "monthly", "yearly"].map((freq) => (
                <Controller
                  key={freq}
                  control={control}
                  name={"frequency" as Path<T>}
                  render={({ field: { onChange, value: currentFreq } }) => (
                    <TouchableOpacity
                      onPress={() => onChange(freq)}
                      className={`flex-1 py-2.5 rounded-xl items-center border ${
                        currentFreq === freq
                          ? "border-[#06B6D4] bg-[#06B6D4]/10"
                          : isLight
                            ? "border-black/10 bg-black/5"
                            : "border-white/10 bg-white/5"
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-bold uppercase ${
                          currentFreq === freq ? "text-[#06B6D4]" : textColor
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
  );
};

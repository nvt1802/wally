import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Modal,
} from "react-native";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getHours,
  getMinutes,
  isSameDay,
  isSameMonth,
  setHours,
  setMinutes,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { enUS, vi } from "date-fns/locale";
import { BlurView } from "expo-blur";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
} from "lucide-react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface DatePickerProps {
  visible: boolean;
  onClose: () => void;
  value: Date;
  onChange: (date: Date) => void;
  isLight: boolean;
  language: string;
  t: (key: string) => string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  visible,
  onClose,
  value,
  onChange,
  isLight,
  language,
  t,
}) => {
  const locale = language === "vi" ? vi : enUS;

  const [viewDate, setViewDate] = useState(new Date(value));
  const [mode, setMode] = useState<"date" | "time">("date");

  // Time states
  const [selectedHours, setSelectedHours] = useState(getHours(value));
  const [selectedMinutes, setSelectedMinutes] = useState(getMinutes(value));

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(viewDate), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [viewDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 });
    return Array.from({ length: 7 }).map((_, i) =>
      format(addDays(start, i), "EEEEEE", { locale }),
    );
  }, [locale]);

  const handlePrevMonth = () => setViewDate(subMonths(viewDate, 1));
  const handleNextMonth = () => setViewDate(addMonths(viewDate, 1));

  const handleDateSelect = (date: Date) => {
    const newDate = setMinutes(setHours(date, selectedHours), selectedMinutes);
    onChange(newDate);
  };

  const handleTimeChange = (h: number, m: number) => {
    setSelectedHours(h);
    setSelectedMinutes(m);
    const newDate = setMinutes(setHours(value, h), m);
    onChange(newDate);
  };

  const textColor = isLight ? "#0F172A" : "#FFFFFF";
  const subTextColor = isLight ? "#64748B" : "#94A3B8";
  const activeColor = "#3B82F6";
  const bgColor = isLight ? "rgba(255,255,255,0.9)" : "rgba(15,23,42,0.9)";
  const btnBg = isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)";

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlayContainer}>
        <TouchableOpacity
          activeOpacity={1}
          style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.4)" }]}
          onPress={onClose}
        />

      <BlurView
        intensity={isLight ? 100 : 80}
        tint={isLight ? "light" : "dark"}
        style={styles.blurContainer}
      >
        <View style={[styles.content, { backgroundColor: bgColor }]}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: textColor }]}>
                {mode === "date"
                  ? t("transactions.select_date")
                  : t("transactions.select_time")}
              </Text>
              <Text style={[styles.subtitle, { color: subTextColor }]}>
                {format(value, "eeee, dd MMMM yyyy", { locale })}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: btnBg }]}
            >
              <X size={20} color={isLight ? "#000" : "#fff"} />
            </TouchableOpacity>
          </View>

          {/* Mode Switcher */}
          <View style={[styles.modeSwitcher, { backgroundColor: btnBg }]}>
            <TouchableOpacity
              onPress={() => setMode("date")}
              style={[
                styles.modeBtn,
                mode === "date" && (isLight ? styles.modeBtnActiveLight : styles.modeBtnActiveDark),
              ]}
            >
              <CalendarIcon
                size={16}
                color={
                  mode === "date"
                    ? activeColor
                    : isLight
                      ? "#64748b"
                      : "#94a3b8"
                }
              />
              <Text
                style={[
                  styles.modeBtnText,
                  { color: mode === "date" ? textColor : subTextColor },
                ]}
              >
                {t("transactions.date")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setMode("time")}
              style={[
                styles.modeBtn,
                mode === "time" && (isLight ? styles.modeBtnActiveLight : styles.modeBtnActiveDark),
              ]}
            >
              <Clock
                size={16}
                color={
                  mode === "time"
                    ? activeColor
                    : isLight
                      ? "#64748b"
                      : "#94a3b8"
                }
              />
              <Text
                style={[
                  styles.modeBtnText,
                  { color: mode === "time" ? textColor : subTextColor },
                ]}
              >
                {t("transactions.time")}
              </Text>
            </TouchableOpacity>
          </View>

          {mode === "date" ? (
            <View>
              {/* Month Navigation */}
              <View style={styles.monthNav}>
                <Text style={[styles.monthText, { color: textColor }]}>
                  {format(viewDate, "MMMM yyyy", { locale })}
                </Text>
                <View style={styles.monthBtns}>
                  <TouchableOpacity
                    onPress={handlePrevMonth}
                    style={[styles.navBtn, { backgroundColor: btnBg }]}
                  >
                    <ChevronLeft size={20} color={isLight ? "#000" : "#fff"} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleNextMonth}
                    style={[styles.navBtn, { backgroundColor: btnBg }]}
                  >
                    <ChevronRight size={20} color={isLight ? "#000" : "#fff"} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Week Days */}
              <View style={styles.weekDays}>
                {weekDays.map((day, i) => (
                  <Text key={i} style={styles.weekDayText}>
                    {day}
                  </Text>
                ))}
              </View>

              {/* Calendar Grid */}
              <View style={styles.calendarGrid}>
                {days.map((date, i) => {
                  const isSelected = isSameDay(date, value);
                  const isCurrentMonth = isSameMonth(date, viewDate);
                  return (
                    <TouchableOpacity
                      key={i}
                      onPress={() => handleDateSelect(date)}
                      style={styles.dayCell}
                    >
                      <View
                        style={[
                          styles.dayInner,
                          isSelected && styles.daySelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayText,
                            isSelected
                              ? styles.dayTextSelected
                              : isCurrentMonth
                                ? { color: textColor }
                                : { color: isLight ? "#CBD5E1" : "#475569" },
                          ]}
                        >
                          {format(date, "d")}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ) : (
            <View style={styles.timeContainer}>
              {/* Hours */}
              <View style={styles.timeColumn}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  snapToInterval={40}
                  onMomentumScrollEnd={(e) => {
                    const y = e.nativeEvent.contentOffset.y;
                    const h = Math.round(y / 40);
                    handleTimeChange(h, selectedMinutes);
                  }}
                  contentOffset={{ x: 0, y: selectedHours * 40 }}
                  contentContainerStyle={{ paddingVertical: 100 }}
                >
                  {Array.from({ length: 24 }).map((_, i) => (
                    <View key={i} style={styles.timeItem}>
                      <Text
                        style={[
                          styles.timeText,
                          { color: selectedHours === i ? activeColor : textColor },
                        ]}
                      >
                        {i.toString().padStart(2, "0")}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>

              <Text style={[styles.timeColon, { color: textColor }]}>:</Text>

              {/* Minutes */}
              <View style={styles.timeColumn}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  snapToInterval={40}
                  onMomentumScrollEnd={(e) => {
                    const y = e.nativeEvent.contentOffset.y;
                    const m = Math.round(y / 40);
                    handleTimeChange(selectedHours, m);
                  }}
                  contentOffset={{ x: 0, y: selectedMinutes * 40 }}
                  contentContainerStyle={{ paddingVertical: 100 }}
                >
                  {Array.from({ length: 60 }).map((_, i) => (
                    <View key={i} style={styles.timeItem}>
                      <Text
                        style={[
                          styles.timeText,
                          { color: selectedMinutes === i ? activeColor : textColor },
                        ]}
                      >
                        {i.toString().padStart(2, "0")}
                      </Text>
                    </View>
                  ))}
                </ScrollView>
              </View>
            </View>
          )}

          <TouchableOpacity onPress={onClose} style={styles.confirmBtn}>
            <Text style={styles.confirmBtnText}>{t("common.confirm")}</Text>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: "absolute",
    left: 0,
    top: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    zIndex: 9999,
    justifyContent: "flex-end",
  },
  blurContainer: {
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    overflow: "hidden",
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  closeBtn: {
    padding: 8,
    borderRadius: 999,
  },
  modeSwitcher: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 16,
    marginBottom: 24,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 12,
  },
  modeBtnActiveLight: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  modeBtnActiveDark: {
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  modeBtnText: {
    marginLeft: 8,
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  monthText: {
    fontSize: 16,
    fontWeight: "900",
    textTransform: "capitalize",
  },
  monthBtns: {
    flexDirection: "row",
    gap: 8,
  },
  navBtn: {
    padding: 8,
    borderRadius: 12,
  },
  weekDays: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekDayText: {
    flex: 1,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "900",
    color: "#94A3B8",
    textTransform: "uppercase",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
  },
  dayInner: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  daySelected: {
    backgroundColor: "#3B82F6",
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  dayText: {
    fontSize: 12,
    fontWeight: "900",
  },
  dayTextSelected: {
    color: "#FFFFFF",
  },
  timeContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: 240,
  },
  timeColumn: {
    alignItems: "center",
    width: 80,
  },
  timeItem: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  timeText: {
    fontSize: 24,
    fontWeight: "900",
  },
  timeColon: {
    fontSize: 24,
    fontWeight: "900",
    marginHorizontal: 16,
  },
  confirmBtn: {
    marginTop: 32,
    backgroundColor: "#3B82F6",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  confirmBtnText: {
    color: "#FFFFFF",
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
});

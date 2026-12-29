import { GlassCard } from "@/components/ui/GlassCard";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import {
  BarChart2,
  ChevronLeft,
  Clock,
  Coins,
  GripVertical,
  Home,
  Layers,
  Lock,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react-native";
import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  ImageBackground,
  LayoutAnimation,
  PanResponder,
  Platform,
  ScrollView,
  StatusBar,
  Switch,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";

// Enable LayoutAnimation for Android
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ITEM_HEIGHT = 92; // Total vertical space occupied by each item (height + spacing)

export default function HomeLayoutSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { backgroundImageSetting, dashboardLayout, updateDashboardLayout } =
    useSettingsStore();

  const { textColor, subTextColor, isLight } = useThemeColors();

  // Local sortable state for super snappy drag updates
  const [localLayout, setLocalLayout] = React.useState(dashboardLayout);
  const [activeDragId, setActiveDragId] = React.useState<string | null>(null);

  // Sync state with global store layout on load
  React.useEffect(() => {
    setLocalLayout(dashboardLayout);
  }, [dashboardLayout]);

  // Keep a mutable ref of the layout for the gesture handlers to read from safely
  const layoutRef = React.useRef(localLayout);
  layoutRef.current = localLayout;

  const originalIndexRef = React.useRef<number>(0);
  const dragY = React.useRef(new Animated.Value(0)).current;

  // Toggle visibility of layout sections
  const toggleVisibility = async (id: string) => {
    if (id === "total_assets") return; // total_assets is locked
    Haptics.selectionAsync();

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const updated = localLayout.map((item) =>
      item.id === id ? { ...item, visible: !item.visible } : item,
    );
    setLocalLayout(updated);

    try {
      await updateDashboardLayout(updated);
    } catch (err) {
      console.error("Failed to toggle visibility:", err);
    }
  };

  // Instantiates PanResponders for each dynamic list item to support true drag-and-drop sorting
  const panResponders = React.useMemo(() => {
    const responders: Record<string, any> = {};

    dashboardLayout.forEach((item) => {
      responders[item.id] = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          Haptics.selectionAsync();
          const currentLayout = layoutRef.current;
          const startIndex = currentLayout.findIndex((x) => x.id === item.id);
          originalIndexRef.current = startIndex;

          setActiveDragId(item.id);
          dragY.setValue(0);
        },
        onPanResponderMove: (evt, gestureState) => {
          const currentLayout = layoutRef.current;
          const curIndex = currentLayout.findIndex((x) => x.id === item.id);
          const origIndex = originalIndexRef.current;

          if (curIndex === -1) return;

          // Apply mathematical shift to keep element glued to user finger
          const slotShift = (curIndex - origIndex) * ITEM_HEIGHT;
          dragY.setValue(gestureState.dy - slotShift);

          const dragThreshold = ITEM_HEIGHT / 2;

          // Swap logic based on drag direction boundaries
          if (
            gestureState.dy - slotShift > dragThreshold &&
            curIndex < currentLayout.length - 1
          ) {
            // Dragged down past neighbor
            Haptics.selectionAsync();
            LayoutAnimation.configureNext(
              LayoutAnimation.Presets.easeInEaseOut,
            );

            const nextLayout = [...currentLayout];
            const temp = nextLayout[curIndex];
            nextLayout[curIndex] = nextLayout[curIndex + 1];
            nextLayout[curIndex + 1] = temp;

            setLocalLayout(nextLayout);
          } else if (
            gestureState.dy - slotShift < -dragThreshold &&
            curIndex > 0
          ) {
            // Dragged up past neighbor
            Haptics.selectionAsync();
            LayoutAnimation.configureNext(
              LayoutAnimation.Presets.easeInEaseOut,
            );

            const nextLayout = [...currentLayout];
            const temp = nextLayout[curIndex];
            nextLayout[curIndex] = nextLayout[curIndex - 1];
            nextLayout[curIndex - 1] = temp;

            setLocalLayout(nextLayout);
          }
        },
        onPanResponderRelease: () => {
          setActiveDragId(null);

          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 40,
            friction: 7,
          }).start(async () => {
            Haptics.selectionAsync();
            try {
              await updateDashboardLayout(layoutRef.current);
            } catch (err) {
              console.error("Failed to save layout order:", err);
            }
          });
        },
        onPanResponderTerminate: () => {
          setActiveDragId(null);
          dragY.setValue(0);
        },
      });
    });

    return responders;
  }, [dashboardLayout, updateDashboardLayout, dragY]);

  // Get matching icon for each dashboard section
  const getSectionIcon = (id: string, color: string) => {
    const size = 18;
    switch (id) {
      case "total_assets":
        return <Wallet size={size} color={color} />;
      case "goals":
        return <Target size={size} color={color} />;
      case "ai_insight":
        return <Sparkles size={size} color={color} />;
      case "weekly_spending":
        return <BarChart2 size={size} color={color} />;
      case "gold_prices":
        return <Coins size={size} color={color} />;
      case "accounts_assets":
        return <Home size={size} color={color} />;
      case "recent_transactions":
        return <Clock size={size} color={color} />;
      default:
        return <Layers size={size} color={color} />;
    }
  };

  // Get beautiful background colors for section icons
  const getIconColor = (id: string) => {
    switch (id) {
      case "total_assets":
        return "#10B981"; // Emerald
      case "goals":
        return "#3B82F6"; // Blue
      case "ai_insight":
        return "#A855F7"; // Purple
      case "weekly_spending":
        return "#F59E0B"; // Amber
      case "gold_prices":
        return "#EAB308"; // Gold
      case "accounts_assets":
        return "#14B8A6"; // Teal
      case "recent_transactions":
        return "#EF4444"; // Red
      default:
        return "#64748B"; // Slate
    }
  };

  // Get section localized names & descriptions
  const getSectionDetails = (id: string) => {
    switch (id) {
      case "total_assets":
        return {
          title: t("dashboard.total_balance", "Tổng tài sản"),
          description: t(
            "dashboard.total_balance_desc",
            "Biểu đồ số dư tài sản tổng hợp",
          ),
        };
      case "goals":
        return {
          title: t("goals.summary_title", "Mục tiêu tài chính"),
          description: t(
            "goals.summary_desc_layout",
            "Theo dõi tiến độ hoàn thành các kế hoạch tiết kiệm",
          ),
        };
      case "ai_insight":
        return {
          title: t("settings.ai_advisor", "Trợ lý Wally AI"),
          description: t(
            "settings.ai_advisor_desc_layout",
            "Xem các mẹo phân tích, dự chi tiêu thông minh",
          ),
        };
      case "weekly_spending":
        return {
          title: t("dashboard.weekly_spending", "Chi tiêu hàng tuần"),
          description: t(
            "dashboard.weekly_spending_desc",
            "Biểu đồ cột chi tiêu trong tuần qua",
          ),
        };
      case "gold_prices":
        return {
          title: t("dashboard.gold_prices", "Giá vàng hôm nay"),
          description: t(
            "dashboard.gold_prices_desc",
            "Theo dõi giá vàng mua vào & bán ra mới nhất",
          ),
        };
      case "accounts_assets":
        return {
          title: t("dashboard.accounts_assets", "Tài khoản & Tài sản"),
          description: t(
            "dashboard.accounts_assets_desc",
            "Danh sách các tài khoản ngân hàng, ví, tiết kiệm",
          ),
        };
      case "recent_transactions":
        return {
          title: t("dashboard.recent_transactions", "Hoạt động gần đây"),
          description: t(
            "dashboard.recent_transactions_desc",
            "Giao dịch mới thực hiện trong tháng",
          ),
        };
      default:
        return { title: id, description: "" };
    }
  };

  return (
    <ImageBackground
      source={getAppBackground(backgroundImageSetting)}
      className="flex-1"
      resizeMode="cover"
    >
      <StatusBar
        barStyle={
          backgroundImageSetting === "light" ? "dark-content" : "light-content"
        }
      />
      <Stack.Screen options={{ headerShown: false }} />

      {/* Premium Header */}
      <View
        className="pt-14 pb-4 px-6 flex-row items-center border-b"
        style={{
          borderColor: isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)",
        }}
      >
        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync();
            router.back();
          }}
          className={`w-10 h-10 rounded-2xl items-center justify-center ${
            isLight ? "bg-white/80 shadow-sm" : "bg-white/10"
          }`}
        >
          <ChevronLeft
            size={20}
            color={textColor === "text-white" ? "#FFFFFF" : "#1E293B"}
          />
        </TouchableOpacity>
        <View className="ml-4 flex-1">
          <Text className={`${textColor} text-xl font-black`}>
            {t("settings.home_layout")}
          </Text>
          <Text className={`${subTextColor} text-xs font-medium opacity-70`}>
            {t("settings.home_layout_desc")}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        scrollEnabled={activeDragId === null} // Disable main scroll when user is dragging an item!
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 40,
        }}
      >
        <GlassCard className="p-4 mb-6" borderRadius={24}>
          <Text className={`${textColor} text-sm font-black mb-4`}>
            {t("settings.layout_order", "THỨ TỰ HIỂN THỊ (KÉO THẢ)")}
          </Text>

          <View style={{ height: localLayout.length * ITEM_HEIGHT }}>
            {localLayout.map((section) => {
              const { title, description } = getSectionDetails(section.id);
              const iconBg = getIconColor(section.id);
              const isLocked = section.id === "total_assets";
              const isDragging = activeDragId === section.id;

              const responder = panResponders[section.id];

              // Drag Translation Styles
              const animatedStyle = isDragging
                ? {
                    transform: [{ translateY: dragY }],
                    zIndex: 99,
                    elevation: 5,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    opacity: 0.95,
                  }
                : {};

              return (
                <Animated.View
                  key={section.id}
                  style={[
                    {
                      height: ITEM_HEIGHT - 16,
                      marginBottom: 16,
                    },
                    animatedStyle,
                  ]}
                >
                  <View
                    className={`flex-row items-center justify-between p-3.5 rounded-2xl ${
                      isLight ? "bg-black/5" : "bg-white/5"
                    } ${!section.visible && !isDragging ? "opacity-40" : ""}`}
                    style={{ flex: 1 }}
                  >
                    {/* Left: Drag Handle */}
                    <View
                      {...responder.panHandlers}
                      className={`w-9 h-9 rounded-xl items-center justify-center mr-3 ${
                        isLight ? "bg-white shadow-sm" : "bg-white/10"
                      }`}
                      style={{ cursor: "grab" }}
                    >
                      <GripVertical
                        size={16}
                        color={
                          textColor === "text-white" ? "#FFFFFF" : "#1E293B"
                        }
                      />
                    </View>

                    {/* Icon Representation */}
                    <View
                      className="w-9 h-9 rounded-xl items-center justify-center mr-3"
                      style={{ backgroundColor: `${iconBg}20` }}
                    >
                      {getSectionIcon(section.id, iconBg)}
                    </View>

                    {/* Info details */}
                    <View className="flex-1 mr-2">
                      <Text className={`${textColor} font-black text-sm`}>
                        {title}
                      </Text>
                      <Text
                        className={`${subTextColor} text-[10px] font-bold opacity-60 leading-3 mt-0.5`}
                      >
                        {description}
                      </Text>
                    </View>

                    {/* Switch toggle or lock indicator */}
                    <View className="items-center justify-center pl-2">
                      {isLocked ? (
                        <View className="flex-row items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-xl">
                          <Lock size={10} color="#10B981" />
                          <Text className="text-emerald-500 text-[8px] font-black uppercase">
                            {t("settings.layout_locked_hint")}
                          </Text>
                        </View>
                      ) : (
                        <Switch
                          value={section.visible}
                          onValueChange={() => toggleVisibility(section.id)}
                          trackColor={{ false: "#767577", true: "#8B5CF6" }}
                          thumbColor={
                            section.visible
                              ? "#FFFFFF"
                              : isLight
                                ? "#F4F3F4"
                                : "#999"
                          }
                        />
                      )}
                    </View>
                  </View>
                </Animated.View>
              );
            })}
          </View>
        </GlassCard>

        {/* Tip notification banner */}
        <View className="flex-row gap-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4">
          <Sparkles size={16} color="#3B82F6" className="mt-0.5" />
          <View className="flex-1">
            <Text className="text-blue-500 font-bold text-xs">
              {t("settings.layout_tip_title", "Mẹo kéo thả")}
            </Text>
            <Text className="text-blue-500/80 text-[10px] leading-4 font-bold mt-0.5">
              {t(
                "settings.layout_tip_desc_drag",
                "Chạm và giữ vào biểu tượng 6 chấm (Grip) bên trái, sau đó kéo lên hoặc xuống để thay đổi thứ tự hiển thị của các mục tức thì.",
              )}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
}

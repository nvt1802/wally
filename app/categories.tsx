import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { GlassCard } from "@/components/ui/GlassCard";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getIcon } from "@/utils/icons";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Check, ChevronLeft, Edit2, Plus, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const CATEGORY_ICONS = [
  // 1. Ăn uống & Hàng quán (Food & Dining)
  "Coffee",       // Cà phê, trà sữa
  "Utensils",     // Ăn tiệm, cơm trưa
  "ChefHat",      // Đi chợ, nấu ăn
  "Cake",         // Bánh ngọt, sinh nhật
  "Wine",         // Nhậu nhẹt, bia bọt
  "GlassWater",   // Nước uống, đồ giải khát

  // 2. Mua sắm & Làm đẹp (Shopping & Beauty)
  "ShoppingBag",  // Quần áo, thời trang
  "ShoppingCart", // Đi siêu thị, tạp hóa
  "Tag",          // Săn sale, mua sắm linh tinh
  "Shirt",        // Giày dép, trang phục
  "Sparkles",     // Mỹ phẩm, spa, skincare
  "Gift",         // Quà tặng, cưới hỏi
  "Package",      // Mua hàng online, phí ship
  "Baby",         // Bỉm sữa, đồ chơi trẻ em

  // 3. Nhà cửa & Hóa đơn (Home & Utilities)
  "Home",         // Tiền thuê nhà, trọ
  "Zap",          // Tiền điện
  "Droplet",      // Tiền nước
  "Wifi",         // Tiền mạng, internet
  "Phone",        // Nạp tiền điện thoại
  "Key",          // Thuê nhà, mua nhà
  "Hammer",       // Sửa nhà, gia dụng
  "Lightbulb",    // Mua sắm bóng đèn, đồ điện
  "Trash",        // Phí vệ sinh, rác thải

  // 4. Di chuyển & Du lịch (Transit & Travel)
  "Car",          // Grab, Taxi, xe khách
  "Bike",         // Đổ xăng xe máy, sửa xe
  "Fuel",         // Đổ xăng ô tô, dầu
  "Plane",        // Du lịch, vé máy bay
  "Train",        // Vé tàu hỏa, tàu điện
  "Map",          // Phượt, tham quan

  // 5. Y tế & Sức khỏe (Health & Wellness)
  "Heart",        // Bảo hiểm sức khỏe
  "Stethoscope",  // Khám bệnh, bệnh viện
  "Pills",        // Mua thuốc, nhà thuốc
  "Dumbbell",     // Tập gym, thể thao
  "Scissors",     // Cắt tóc, làm móng (spa)
  "PawPrint",     // Thú cưng, đồ ăn thú cưng

  // 6. Giáo dục & Công việc (Education & Work)
  "Book",         // Sách vở, giáo trình
  "GraduationCap",// Học phí, khóa học
  "Briefcase",    // Công tác, đầu tư việc làm
  "PenTool",      // Văn phòng phẩm, vẽ vời

  // 7. Giải trí & Sở thích (Leisure & Hobbies)
  "Gamepad",      // Nạp game, net
  "Music",        // Karaoke, concert
  "Film",         // Xem phim rạp
  "Camera",       // Nhiếp ảnh, chụp hình
  "Tv",           // Đăng ký Netflix, Spotify
  "Trophy",       // Giải thưởng, thể thao vui

  // 8. Tài chính & Khẩn cấp (Finance & Emergency)
  "PiggyBank",    // Tiết kiệm
  "Coins",        // Đầu tư tài chính
  "ShieldAlert",  // Phạt vi phạm, khẩn cấp
  "Settings",     // Chi phí hệ thống, cấu hình khác
];

const CATEGORY_COLORS = [
  "#5B7FFF", // Wally Blue
  "#10B981", // Emerald Green
  "#F59E0B", // Amber Gold
  "#EF4444", // Ruby Red
  "#8B5CF6", // Violet Purple
  "#EC4899", // Sunset Pink
  "#06B6D4", // Cyan Splash
  "#F97316", // Tangerine Orange
  "#14B8A6", // Teal Breeze
  "#A855F7", // Neon Purple
  "#F43F5E", // Rose Red
  "#6366F1", // Indigo Dream
  "#84CC16", // Lime Green
  "#0EA5E9", // Sky Blue
  "#D946EF", // Magenta Magic
  "#64748B", // Cool Slate
];

export default function CategoriesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    categories,
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCategoryStore();
  const { appTheme } = useSettingsStore();
  const { textColor, subTextColor, iconColor, isLight } = useThemeColors();

  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense");
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);

  // Form State
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("HelpCircle");
  const [color, setColor] = useState("#5B7FFF");

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openAddModal = () => {
    Haptics.selectionAsync();
    setEditingCategory(null);
    setName("");
    setIcon("ShoppingBag");
    setColor("#5B7FFF");
    setModalVisible(true);
  };

  const openEditModal = (category: any) => {
    Haptics.selectionAsync();
    setEditingCategory(category);
    setName(category.name);
    setIcon(category.icon || "HelpCircle");
    setColor(category.color || "#5B7FFF");
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert(t("common.error"), t("categories.error_empty_name"));
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name, icon, color });
      } else {
        await addCategory({ name, type: activeTab, icon, color });
      }
      setModalVisible(false);
    } catch (error) {
      console.error(error);
      Alert.alert(t("common.error"), t("categories.error_save"));
    }
  };

  const handleDelete = (id: string, isDefault: boolean) => {
    if (isDefault) {
      Alert.alert(t("common.success"), t("categories.error_delete_default"));
      return;
    }
    setCategoryToDelete(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    try {
      setIsDeleting(true);
      await deleteCategory(categoryToDelete);
      setDeleteModalVisible(false);
      setCategoryToDelete(null);
    } catch (error) {
      console.error(error);
      Alert.alert(t("common.error"), t("categories.error_save"));
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredCategories = categories.filter((c) => c.type === activeTab);

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <View className="flex-1 px-6 pt-[60px]">
        {/* Header */}
        <View className="mb-8 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/10"} items-center justify-center mr-4`}
            >
              <ChevronLeft size={20} color={iconColor} />
            </TouchableOpacity>
            <View>
              <Text
                className={`${textColor} text-3xl font-black tracking-tight`}
              >
                {t("categories.title")}
              </Text>
              <Text
                className={`${subTextColor} text-[9px] font-black uppercase tracking-[2px]`}
              >
                {t("categories.subtitle")}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={openAddModal}
            className="w-12 h-12 rounded-2xl bg-blue-500 items-center justify-center shadow-lg shadow-blue-500/50"
          >
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Tab Switcher */}
        <View
          className={`flex-row ${isLight ? "bg-black/5" : "bg-white/5"} rounded-2xl p-1 mb-8`}
        >
          <TouchableOpacity
            onPress={() => {
              setActiveTab("expense");
              Haptics.selectionAsync();
            }}
            className={`flex-1 py-3 rounded-xl items-center ${activeTab === "expense" ? "bg-blue-500" : ""}`}
          >
            <Text
              className={`font-bold ${activeTab === "expense" ? "text-white" : subTextColor}`}
            >
              {t("categories.expense")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setActiveTab("income");
              Haptics.selectionAsync();
            }}
            className={`flex-1 py-3 rounded-xl items-center ${activeTab === "income" ? "bg-blue-500" : ""}`}
          >
            <Text
              className={`font-bold ${activeTab === "income" ? "text-white" : subTextColor}`}
            >
              {t("categories.income")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* List */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {filteredCategories.map((cat) => (
            <GlassCard
              key={cat.id}
              className="mb-4 p-4"
              intensity={isLight ? 80 : 30}
              borderRadius={20}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <View
                    className="w-10 h-10 rounded-xl items-center justify-center mr-4"
                    style={{ backgroundColor: cat.color + "20" }}
                  >
                    {getIcon(cat.icon, 20, cat.color)}
                  </View>
                  <View>
                    <Text className={`${textColor} font-bold`}>{cat.name}</Text>
                    {cat.isDefault && (
                      <Text
                        className={`${subTextColor} text-[8px] font-black uppercase tracking-widest mt-0.5`}
                      >
                        {t("categories.default_tag")}
                      </Text>
                    )}
                  </View>
                </View>

                <View className="flex-row gap-2">
                  <TouchableOpacity
                    onPress={() => openEditModal(cat)}
                    className={`w-8 h-8 rounded-lg ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
                  >
                    <Edit2
                      size={14}
                      color={
                        isLight ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)"
                      }
                    />
                  </TouchableOpacity>
                  {!cat.isDefault && (
                    <TouchableOpacity
                      onPress={() => handleDelete(cat.id, cat.isDefault)}
                      className="w-8 h-8 rounded-lg bg-red-500/10 items-center justify-center"
                    >
                      <Trash2 size={14} color="#EF4444" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </GlassCard>
          ))}

          {filteredCategories.length === 0 && (
            <View className="items-center py-20">
              <Text
                className={`${subTextColor} font-bold uppercase tracking-widest`}
              >
                {t("categories.empty")}
              </Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Add/Edit Modal */}
      <BottomSheet
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={
          editingCategory
            ? t("categories.edit_title")
            : t("categories.add_title")
        }
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-3`}
            >
              {t("categories.category_name")}
            </Text>
            <TextInput
              className={`${textColor} text-xl font-bold py-3 border-b ${isLight ? "border-black/10" : "border-white/10"}`}
              placeholder={t("categories.name_placeholder")}
              placeholderTextColor={
                isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.2)"
              }
              value={name}
              onChangeText={setName}
              autoFocus={true}
            />
          </View>

          <View className="mb-6">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-4`}
            >
              {t("categories.icon")}
            </Text>
            <View className="flex-row flex-wrap gap-4">
              {CATEGORY_ICONS.map((iconName) => (
                <TouchableOpacity
                  key={iconName}
                  onPress={() => setIcon(iconName)}
                  className={`w-12 h-12 rounded-2xl items-center justify-center border ${icon === iconName ? "border-blue-400 bg-blue-400/10" : isLight ? "border-black/5 bg-black/5" : "border-white/5 bg-white/5"}`}
                >
                  {getIcon(
                    iconName,
                    20,
                    icon === iconName
                      ? "#5B7FFF"
                      : isLight
                        ? "rgba(0,0,0,0.4)"
                        : "rgba(255,255,255,0.4)",
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="mb-8">
            <Text
              className={`${subTextColor} text-[10px] font-black uppercase tracking-widest mb-4`}
            >
              {t("categories.color")}
            </Text>
            <View className="flex-row flex-wrap gap-4">
              {CATEGORY_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  className={`w-10 h-10 rounded-full items-center justify-center border-2 ${color === c ? (isLight ? "border-slate-900" : "border-white") : "border-transparent"}`}
                  style={{ backgroundColor: c }}
                >
                  {color === c && <Check size={16} color="white" />}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button
            title={
              editingCategory ? t("categories.update") : t("categories.create")
            }
            onPress={handleSave}
            className="bg-blue-500 rounded-2xl py-4 mb-6"
          />
        </ScrollView>
      </BottomSheet>

      <Dialog
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={confirmDelete}
        title={t("categories.delete_title")}
        description={t("categories.delete_desc")}
        confirmLabel={t("categories.delete_confirm")}
        isDanger={true}
        isLoading={isDeleting}
      />
    </ImageBackground>
  );
}

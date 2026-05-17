export interface Reward {
  id: string;
  level: number;
  type: "theme" | "icon_pack" | "effect" | "feature";
  name: string;
  description: string;
  value: string; // The ID of the theme, icon pack, or feature key
  icon: string;
}

export const LEVEL_REWARDS: Reward[] = [
  {
    id: "reward_lvl_2",
    level: 2,
    type: "effect",
    name: "Vòng bo Sơ cấp",
    description: "Avatar của bạn bắt đầu có màu sắc riêng biệt theo cấp độ.",
    value: "basic_ring",
    icon: "award",
  },
  {
    id: "reward_lvl_3",
    level: 3,
    type: "theme",
    name: "Hình nền Sáng Thượng Lưu",
    description: "Mở khóa hình nền Sáng Thượng Lưu với dải chuyển màu mượt mà đầy phong cách.",
    value: "light_luxury",
    icon: "palette",
  },
  {
    id: "reward_lvl_5",
    level: 5,
    type: "icon_pack",
    name: "Bộ Icon Màu sắc",
    description: "Mở khóa bộ icon đa dạng màu sắc cho các tài khoản.",
    value: "color_pack_1",
    icon: "package",
  },
  {
    id: "reward_lvl_7",
    level: 7,
    type: "theme",
    name: "Hình nền Lụa Cực Quang",
    description: "Mở khóa hình nền Lụa Cực Quang với hiệu ứng lụa phát sáng thanh tao.",
    value: "light_premium",
    icon: "palette",
  },
  {
    id: "reward_lvl_10",
    level: 10,
    type: "theme",
    name: "Hình nền Vàng Hắc Thạch & Chủ đề Vàng Kim",
    description: "Mở khóa giao diện Vàng Kim quý phái cùng hình nền cẩm thạch Vàng Hắc Thạch tràn viền cực kỳ sang trọng.",
    value: "gold",
    icon: "palette",
  },
  {
    id: "reward_lvl_12",
    level: 12,
    type: "theme",
    name: "Hình nền Bóng Đêm Neon",
    description: "Mở khóa hình nền Bóng Đêm Neon tràn viền mượt mà đầy huyền ảo.",
    value: "dark_neon",
    icon: "palette",
  },
  {
    id: "reward_lvl_15",
    level: 15,
    type: "effect",
    name: "Hào quang Rạng rỡ",
    description: "Mở khóa hiệu ứng tỏa sáng (Glow) quanh ảnh đại diện của bạn.",
    value: "glow_effect",
    icon: "star",
  },
  {
    id: "reward_lvl_20",
    level: 20,
    type: "feature",
    name: "Dự báo Chi tiêu AI",
    description: "Mở khóa tính năng dự báo chi tiêu thông minh dựa trên lịch sử giao dịch.",
    value: "ai_forecast",
    icon: "zap",
  },
  {
    id: "reward_lvl_25",
    level: 25,
    type: "effect",
    name: "Nhịp thở Năng lượng",
    description: "Ảnh đại diện của bạn bắt đầu chuyển động nhịp thở (Pulse) đầy sinh động.",
    value: "pulse_effect",
    icon: "zap",
  },
  {
    id: "reward_lvl_30",
    level: 30,
    type: "theme",
    name: "Hình nền Tinh Vân Đêm & Chủ đề Đêm Khuya",
    description: "Mở khóa giao diện Đêm Khuya huyền bí cùng hình nền Tinh Vân Đêm Khuya tràn viền tuyệt đẹp.",
    value: "midnight",
    icon: "moon",
  },
  {
    id: "reward_lvl_50",
    level: 50,
    type: "effect",
    name: "Hào quang Huyền thoại",
    description: "Hiệu ứng tỏa sáng cực đại rực rỡ và nhịp thở chuyển màu đẳng cấp nhất dành cho VIP.",
    value: "intense_pulse",
    icon: "crown",
  },
];

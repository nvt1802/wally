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
    id: "reward_lvl_5",
    level: 5,
    type: "icon_pack",
    name: "Bộ Icon Màu sắc",
    description: "Mở khóa bộ icon đa dạng màu sắc cho các tài khoản.",
    value: "color_pack_1",
    icon: "package",
  },
  {
    id: "reward_lvl_10",
    level: 10,
    type: "effect",
    name: "Hào quang Rạng rỡ",
    description: "Mở khóa hiệu ứng tỏa sáng (Glow) quanh avatar.",
    value: "glow_effect",
    icon: "star",
  },
  {
    id: "reward_lvl_15",
    level: 15,
    type: "theme",
    name: "Giao diện Gold Luxury",
    description: "Trải nghiệm giao diện vàng sang trọng dành cho người dùng tích cực.",
    value: "gold",
    icon: "palette",
  },
  {
    id: "reward_lvl_20",
    level: 20,
    type: "feature",
    name: "Dự báo Chi tiêu AI",
    description: "Mở khóa tính năng dự báo chi tiêu thông minh dựa trên lịch sử.",
    value: "ai_forecast",
    icon: "zap",
  },
  {
    id: "reward_lvl_25",
    level: 25,
    type: "effect",
    name: "Nhịp thở Năng lượng",
    description: "Avatar của bạn bắt đầu chuyển động nhịp nhàng (Pulse).",
    value: "pulse_effect",
    icon: "zap",
  },
  {
    id: "reward_lvl_30",
    level: 30,
    type: "effect",
    name: "Hào quang Huyền thoại",
    description: "Hiệu ứng tỏa sáng rực rỡ và nhịp thở đẳng cấp nhất.",
    value: "intense_pulse",
    icon: "crown",
  },
  {
    id: "reward_lvl_50",
    level: 50,
    type: "theme",
    name: "Giao diện Midnight Deep",
    description: "Giao diện tối huyền bí và đẳng cấp nhất dành cho VIP.",
    value: "midnight",
    icon: "moon",
  },
];

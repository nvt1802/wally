import { useSettingsStore } from "@/store/useSettingsStore";

export const formatCurrency = (amount: number, hideBalance?: boolean) => {
  if (hideBalance) return "********";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

export const getAccountTypeLabel = (type: string) => {
  switch (type) {
    case "cash":
      return "Tiền mặt";
    case "bank":
      return "Ngân hàng";
    case "e-wallet":
      return "Ví điện tử";
    case "savings":
      return "Tiết kiệm";
    case "investment":
      return "Đầu tư";
    case "asset":
      return "Tài sản";
    default:
      return "Khác";
  }
};

export const getAssetTypeLabel = (type: string) => {
  switch (type) {
    case "gold":
      return "Vàng SJC/9999";
    case "stock":
      return "Chứng khoán";
    case "crypto":
      return "Tiền điện tử";
    case "property":
      return "Bất động sản";
    default:
      return "Tài sản khác";
  }
};

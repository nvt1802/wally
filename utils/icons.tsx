import { BankLogo } from "@/components/icons/BankLogo";
import * as LucideIcons from "lucide-react-native";
import React from "react";

export interface BrandIconPreset {
  id: string;
  name: string;
  short: string;
  color: string;
}

export const BANK_ICON_PRESETS: BrandIconPreset[] = [
  { id: "bank_vcb", name: "Vietcombank", short: "VCB", color: "#006B3F" },
  { id: "bank_tcb", name: "Techcombank", short: "TCB", color: "#E31837" },
  { id: "bank_mb", name: "MB Bank", short: "MB", color: "#141ED2" },
  { id: "bank_bidv", name: "BIDV", short: "BIDV", color: "#00529C" },
  { id: "bank_vtb", name: "VietinBank", short: "VTB", color: "#00599D" },
  { id: "bank_acb", name: "ACB", short: "ACB", color: "#005BAA" },
  { id: "bank_tpb", name: "TPBank", short: "TPB", color: "#6C2D91" },
  { id: "bank_vpb", name: "VPBank", short: "VPB", color: "#008B45" },
  { id: "bank_stb", name: "Sacombank", short: "STB", color: "#00529B" },
  { id: "bank_vib", name: "VIB", short: "VIB", color: "#0066B3" },
  { id: "bank_agr", name: "Agribank", short: "AGR", color: "#A6192E" },
  { id: "bank_hdb", name: "HDBank", short: "HDB", color: "#E31E24" },
  { id: "bank_msb", name: "MSB", short: "MSB", color: "#F37021" },
  { id: "bank_ocb", name: "OCB", short: "OCB", color: "#008C45" },
  { id: "bank_shb", name: "SHB", short: "SHB", color: "#F36F21" },
  { id: "bank_seab", name: "SeABank", short: "SEAB", color: "#DA2128" },
  { id: "bank_cake", name: "Cake", short: "CAKE", color: "#FF4D8D" },
  { id: "bank_timo", name: "Timo", short: "TIMO", color: "#5B37B7" },
];

export const EWALLET_ICON_PRESETS: BrandIconPreset[] = [
  { id: "wallet_momo", name: "MoMo", short: "MoMo", color: "#A50064" },
  { id: "wallet_zalopay", name: "ZaloPay", short: "Zalo", color: "#0068FF" },
  { id: "wallet_vnpay", name: "VNPay", short: "VNPay", color: "#005BAA" },
  { id: "wallet_shopeepay", name: "ShopeePay", short: "SPay", color: "#EE4D2D" },
  { id: "wallet_viettel", name: "Viettel Money", short: "VT", color: "#EE0033" },
  { id: "wallet_vnpt", name: "VNPT Money", short: "VNPT", color: "#0066B3" },
  { id: "wallet_grabpay", name: "GrabPay", short: "Grab", color: "#00B14F" },
  { id: "wallet_applepay", name: "Apple Pay", short: "APay", color: "#111827" },
  { id: "wallet_googlepay", name: "Google Pay", short: "GPay", color: "#4285F4" },
  { id: "wallet_paypal", name: "PayPal", short: "PP", color: "#003087" },
  { id: "wallet_9pay", name: "9Pay", short: "9Pay", color: "#10B981" },
  { id: "wallet_foxpay", name: "Foxpay", short: "Fox", color: "#F37021" },
];

const BRAND_ICON_MAP: Record<string, BrandIconPreset> = Object.fromEntries(
  [...BANK_ICON_PRESETS, ...EWALLET_ICON_PRESETS].map((item) => [
    item.id,
    item,
  ]),
);

export const getIcon = (name: string, size = 24, color = "#000") => {
  if (BRAND_ICON_MAP[name]) {
    return <BankLogo id={name} size={size} />;
  }

  const IconComponent = (LucideIcons as any)[name] || LucideIcons.HelpCircle;
  return <IconComponent size={size} color={color} />;
};

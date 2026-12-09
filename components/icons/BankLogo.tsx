import React from "react";
import Svg, { Circle, G, Path, Polygon, Rect, Text as SvgText } from "react-native-svg";

interface BankLogoProps {
  id: string;
  size?: number;
}

export const BankLogo: React.FC<BankLogoProps> = ({ id, size = 24 }) => {
  switch (id) {
    // Vietcombank: Nền xanh lá đậm + biểu tượng chữ V cách điệu trắng
    case "bank_vcb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#006B3F" />
          <Path
            d="M11 12.5C13.5 12.5 15.8 14.2 17.5 17.5L20 23.5L24.5 13.5C25.5 11.2 27.5 10 30 10C28.2 11.8 27 14 25.5 17.5L20.5 29.5H18L11.5 15C10.8 13.5 10 12.8 9 12.5H11Z"
            fill="#FFFFFF"
          />
          <Circle cx="20" cy="11.5" r="2.2" fill="#8CC63F" />
        </Svg>
      );

    // Techcombank: Hai hình thoi lồng nhau màu đỏ đặc trưng
    case "bank_tcb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#FFFFFF" />
          <Rect
            x="0.5"
            y="0.5"
            width="39"
            height="39"
            rx="10.5"
            stroke="#E5E7EB"
            strokeWidth="1"
            fill="none"
          />
          <Polygon points="20,6 31,17 20,28 9,17" fill="#E31837" />
          <Polygon points="20,12 25,17 20,22 15,17" fill="#FFFFFF" />
          <Polygon points="20,16 31,27 20,34 9,27" fill="#E31837" opacity={0.9} />
          <Polygon points="20,21 24.5,25.5 20,30 15.5,25.5" fill="#FFFFFF" />
        </Svg>
      );

    // MB Bank: Nền xanh dương đậm + ngôi sao đỏ 5 cánh cách điệu
    case "bank_mb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#141ED2" />
          <Polygon
            points="20,7 23.4,15.5 32.5,16.2 25.5,22.1 27.7,31 20,26.2 12.3,31 14.5,22.1 7.5,16.2 16.6,15.5"
            fill="#E31E24"
          />
          <Circle cx="20" cy="20" r="3.5" fill="#FFFFFF" />
        </Svg>
      );

    // BIDV: Nền xanh lam + bông hoa mai vàng 4 cánh
    case "bank_bidv":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#00529C" />
          <Circle cx="20" cy="12.5" r="4.5" fill="#FDB913" />
          <Circle cx="27.5" cy="20" r="4.5" fill="#FDB913" />
          <Circle cx="20" cy="27.5" r="4.5" fill="#FDB913" />
          <Circle cx="12.5" cy="20" r="4.5" fill="#FDB913" />
          <Circle cx="20" cy="20" r="3.2" fill="#00529C" />
        </Svg>
      );

    // VietinBank: Vòng tròn âm dương xanh - đỏ cách điệu
    case "bank_vtb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#FFFFFF" />
          <Rect
            x="0.5"
            y="0.5"
            width="39"
            height="39"
            rx="10.5"
            stroke="#E5E7EB"
            strokeWidth="1"
            fill="none"
          />
          <Path d="M20 7 A13 13 0 0 1 33 20 L25 20 A5 5 0 0 0 20 15 Z" fill="#00599D" />
          <Path d="M33 20 A13 13 0 0 1 20 33 L20 25 A5 5 0 0 0 25 20 Z" fill="#00599D" />
          <Path d="M20 33 A13 13 0 0 1 7 20 L15 20 A5 5 0 0 0 20 25 Z" fill="#E31837" />
          <Path d="M7 20 A13 13 0 0 1 20 7 L20 15 A5 5 0 0 0 15 20 Z" fill="#E31837" />
          <Circle cx="20" cy="20" r="4" fill="#00599D" />
        </Svg>
      );

    // ACB: Nền xanh dương + vòng tròn chữ C cách điệu trắng
    case "bank_acb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#005BAA" />
          <Path
            d="M27.5 14.5 A9.5 9.5 0 1 0 27.5 25.5"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx="23.5" cy="20" r="2.6" fill="#00AEEF" />
        </Svg>
      );

    // TPBank: Nền tím đậm + khối tam giác cam/tím đặc trưng
    case "bank_tpb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#4A1D70" />
          <Polygon points="20,7 32,29 8,29" fill="#F58220" />
          <Polygon points="20,14 27,27 13,27" fill="#6C2D91" />
          <Polygon points="20,19 24,26 16,26" fill="#FFFFFF" />
        </Svg>
      );

    // VPBank: Nền xanh ngọc + bông hoa thịnh vượng đỏ-xanh lá
    case "bank_vpb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#008B45" />
          <Path
            d="M20 9 C24 14 25 20 20 27 C15 20 16 14 20 9 Z"
            fill="#FFFFFF"
          />
          <Path
            d="M11 16 C16 17 19 21 20 28 C14 26 11 22 11 16 Z"
            fill="#8DC63F"
          />
          <Path
            d="M29 16 C24 17 21 21 20 28 C26 26 29 22 29 16 Z"
            fill="#ED1C24"
          />
        </Svg>
      );

    // Sacombank: Nền xanh dương + dải lụa vàng chữ S
    case "bank_stb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#00529B" />
          <Path
            d="M26 11 C19 10 14 13.5 15 17.5 C16 21 25 20.5 25 24.5 C25 28 19 30 13.5 28"
            stroke="#F5A623"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );

    // VIB: 3 giọt kết nối màu xanh dương & cam
    case "bank_vib":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#0066B3" />
          <Circle cx="14.5" cy="14.5" r="4.2" fill="#F37021" />
          <Circle cx="25.5" cy="14.5" r="4.2" fill="#FFFFFF" />
          <Circle cx="20" cy="25.5" r="4.8" fill="#F37021" />
        </Svg>
      );

    // Agribank: Nền đỏ đô + bông lúa vàng
    case "bank_agr":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#A6192E" />
          <Path
            d="M20 9 L28 29 H23.5 L20 20.5 L16.5 29 H12 Z"
            fill="#FDB913"
          />
          <Rect x="15" y="23.5" width="10" height="2.6" rx="1.3" fill="#FFFFFF" />
        </Svg>
      );

    // HDBank: Nền đỏ + cánh diều vàng
    case "bank_hdb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#E31E24" />
          <Polygon points="20,8 31,18 20,32 9,18" fill="#FDB913" />
          <Polygon points="20,13 26,19 20,27 14,19" fill="#E31E24" />
        </Svg>
      );

    // MSB: Nền cam đỏ + tia nắng mặt trời mọc
    case "bank_msb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#F37021" />
          <Circle cx="20" cy="23" r="6" fill="#FFFFFF" />
          <Path
            d="M11 23 A9 9 0 0 1 29 23"
            stroke="#FDB913"
            strokeWidth="3"
            fill="none"
          />
          <Path
            d="M20 9 V14 M11.5 12.5 L14.5 16 M28.5 12.5 L25.5 16"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </Svg>
      );

    // OCB: Nền xanh lá + đồng tiền vàng lồng nhau
    case "bank_ocb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#008C45" />
          <Circle cx="20" cy="20" r="9.5" stroke="#FDB913" strokeWidth="3.5" fill="none" />
          <Rect x="17" y="17" width="6" height="6" rx="1" fill="#FFFFFF" />
        </Svg>
      );

    // SHB: Nền cam + chữ S & quả địa cầu vàng
    case "bank_shb":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#F36F21" />
          <Circle cx="20" cy="20" r="10" fill="#00529C" />
          <Path
            d="M24.5 14 C20 13 16 15.5 16.5 18.5 C17 21 23.5 20.5 23.5 23.5 C23.5 26 19 27.5 15 26"
            stroke="#FDB913"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );

    // SeABank: Nền đỏ + bông sen trắng cách điệu
    case "bank_seab":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#DA2128" />
          <Path
            d="M20 10 C23.5 15 24 21 20 28 C16 21 16.5 15 20 10 Z"
            fill="#FFFFFF"
          />
          <Path
            d="M11 18 C15.5 19 18 22.5 19 28 C14 27 11.5 23 11 18 Z"
            fill="#FFFFFF"
            opacity={0.85}
          />
          <Path
            d="M29 18 C24.5 19 22 22.5 21 28 C26 27 28.5 23 29 18 Z"
            fill="#FFFFFF"
            opacity={0.85}
          />
        </Svg>
      );

    // Cake by VPBank: Nền hồng neon + hình bánh/chữ C vàng
    case "bank_cake":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#FF4D8D" />
          <Circle cx="20" cy="20" r="10" fill="#FFE600" />
          <Path
            d="M24.5 15.5 A6.5 6.5 0 1 0 24.5 24.5"
            stroke="#FF4D8D"
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );

    // Timo: Nền tím + chữ T & vòng tròn
    case "bank_timo":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#5B37B7" />
          <Rect x="11" y="12" width="18" height="4" rx="2" fill="#FFFFFF" />
          <Rect x="18" y="14" width="4" height="15" rx="2" fill="#FFFFFF" />
          <Circle cx="27" cy="25" r="3" fill="#00D2FF" />
        </Svg>
      );

    // MoMo: Nền hồng cánh sen + 2 vòng tròn trắng đặc trưng
    case "wallet_momo":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#A50064" />
          <G fill="#FFFFFF">
            <Circle cx="14.5" cy="15.5" r="4.2" />
            <Circle cx="25.5" cy="15.5" r="4.2" />
            <Circle cx="14.5" cy="25.5" r="4.2" />
            <Rect x="21.3" y="21.3" width="8.4" height="8.4" rx="2.5" />
          </G>
        </Svg>
      );

    // ZaloPay: Nền xanh Zalo + chữ Z trắng & điểm nhấn xanh lá
    case "wallet_zalopay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#0068FF" />
          <Path
            d="M12 13 H27 L13 27 H28"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Circle cx="28" cy="13" r="3" fill="#00E676" />
        </Svg>
      );

    // VNPay: Chữ V xanh - đỏ cách điệu
    case "wallet_vnpay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#FFFFFF" />
          <Rect
            x="0.5"
            y="0.5"
            width="39"
            height="39"
            rx="10.5"
            stroke="#E5E7EB"
            strokeWidth="1"
            fill="none"
          />
          <Path
            d="M10 12 L19.5 29 L23.5 22 L17 12 Z"
            fill="#005BAA"
          />
          <Path
            d="M23.5 22 L19.5 29 L30 12 H24.5 Z"
            fill="#E31837"
          />
        </Svg>
      );

    // ShopeePay: Nền cam Shopee + túi/ví trắng chữ S
    case "wallet_shopeepay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#EE4D2D" />
          <Path
            d="M15 15 A5 5 0 0 1 25 15"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            fill="none"
          />
          <Rect x="10.5" y="15" width="19" height="15" rx="3" fill="#FFFFFF" />
          <SvgText
            x="20"
            y="26.5"
            fill="#EE4D2D"
            fontSize="11.5"
            fontWeight="900"
            textAnchor="middle"
          >
            S
          </SvgText>
        </Svg>
      );

    // Viettel Money: Nền đỏ Viettel + chữ V cách điệu trắng & vàng
    case "wallet_viettel":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#EE0033" />
          <Path
            d="M10.5 13 L20 29 L29.5 13 H24.5 L20 21.5 L15.5 13 Z"
            fill="#FFFFFF"
          />
          <Circle cx="20" cy="12" r="2.3" fill="#FFD100" />
        </Svg>
      );

    // VNPT Money: Nền xanh dương VNPT + vòng cung kết nối trắng
    case "wallet_vnpt":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#0066B3" />
          <Circle cx="20" cy="20" r="10" stroke="#FFFFFF" strokeWidth="3" fill="none" />
          <Path
            d="M14 20 L18.5 25 L26 15"
            stroke="#00C4FF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      );

    // GrabPay / Moca: Nền xanh lá Grab + chữ G đôi cách điệu
    case "wallet_grabpay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#00B14F" />
          <Path
            d="M27.5 15 A9.5 9.5 0 1 0 28.5 23 H21"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );

    // Apple Pay: Nền đen tối giản + biểu tượng thẻ/ví trắng
    case "wallet_applepay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#111827" />
          <Rect x="9" y="13" width="22" height="15" rx="3.5" fill="#FFFFFF" />
          <Rect x="9" y="13" width="22" height="4" rx="1.5" fill="#3B82F6" />
          <Rect x="12" y="21" width="6" height="3" rx="1" fill="#111827" />
        </Svg>
      );

    // Google Pay: Nền trắng + chữ G 4 màu Google
    case "wallet_googlepay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#FFFFFF" />
          <Rect
            x="0.5"
            y="0.5"
            width="39"
            height="39"
            rx="10.5"
            stroke="#E5E7EB"
            strokeWidth="1"
            fill="none"
          />
          <Path d="M20 10 A10 10 0 0 1 27 12.8 L24 15.8 A5.8 5.8 0 0 0 14.5 18 L11 15.3 A10 10 0 0 1 20 10 Z" fill="#EA4335" />
          <Path d="M11 15.3 L14.5 18 A5.8 5.8 0 0 0 14.5 22 L11 24.7 A10 10 0 0 1 11 15.3 Z" fill="#FBBC05" />
          <Path d="M11 24.7 L14.5 22 A5.8 5.8 0 0 0 24.5 24 L27.8 26.6 A10 10 0 0 1 11 24.7 Z" fill="#34A853" />
          <Path d="M29.8 20.2 C29.8 19.4 29.7 18.7 29.6 18 H20 V22.2 H25.5 C25.2 23.4 24.5 24.4 23.5 25 L27.8 26.6 C29.2 25.1 29.8 22.9 29.8 20.2 Z" fill="#4285F4" />
        </Svg>
      );

    // PayPal: Nền xanh đậm + hai chữ P lồng nhau
    case "wallet_paypal":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#003087" />
          <Path
            d="M14 28 L16.5 12 H23 C26 12 27.5 13.8 27 16.5 C26.5 19.5 24 21 21 21 H18 L17 28 Z"
            fill="#FFFFFF"
          />
          <Path
            d="M17.5 30 L19.5 16.5 H25 C27.5 16.5 29 18 28.5 20.5 C28 23 26 24.2 23 24.2 H20.5 L19.5 30 Z"
            fill="#009CDE"
            opacity={0.9}
          />
        </Svg>
      );

    // 9Pay: Nền xanh ngọc + số 9 cách điệu trắng
    case "wallet_9pay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#10B981" />
          <Circle cx="20" cy="17" r="5.5" stroke="#FFFFFF" strokeWidth="3.5" fill="none" />
          <Path
            d="M25.5 17 C25.5 24 21.5 28.5 15.5 29.5"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );

    // Foxpay: Nền cam FPT + hình đầu cáo trắng cách điệu
    case "wallet_foxpay":
      return (
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Rect width="40" height="40" rx="11" fill="#F37021" />
          <Polygon points="11,12 16,16 24,16 29,12 27,25 20,30 13,25" fill="#FFFFFF" />
          <Polygon points="16,20 20,23 24,20 20,27" fill="#F37021" />
        </Svg>
      );

    default:
      return null;
  }
};

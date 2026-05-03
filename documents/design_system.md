# 🎨 Hệ thống Thiết kế (Design System)

Wally được xây dựng trên ngôn ngữ thiết kế **Modern Glassmorphism**, kết hợp giữa sự sang trọng của hiệu ứng kính mờ và tính hiện đại của trí tuệ nhân tạo.

## 1. Phong cách chủ đạo (Visual Style)
- **Glassmorphism:** Sử dụng các lớp nền mờ (Blur), độ trong suốt thấp kết hợp với viền (Border) mảnh và đổ bóng (Shadow) nhẹ để tạo chiều sâu không gian.
- **Luxury Aesthetic:** Tập trung vào sự tối giản, khoảng trắng hợp lý và các hiệu ứng phát sáng (Glow/Aura) cao cấp.
- **Responsive Layout:** Thiết kế thích ứng linh hoạt trên cả điện thoại và máy tính bảng (Tablet), tối ưu hóa trải nghiệm người dùng theo chiều ngang và dọc.

## 2. Bảng màu (Color Palette)
Hệ thống sử dụng các bộ màu (Theme) được tinh chỉnh kỹ lưỡng:

| Theme | Background | Primary Color | Secondary Color | Cảm hứng |
| :--- | :--- | :--- | :--- | :--- |
| **Ocean** | Indigo Dark | #6366F1 | #A855F7 | Đại dương sâu thẳm (Mặc định) |
| **Midnight**| Black Deep | #38BDF8 | #818CF8 | Bầu trời đêm huyền bí |
| **Forest** | Dark Green | #10B981 | #34D399 | Rừng xanh nhiệt đới |
| **Sunset** | Dark Purple | #F43F5E | #FB923C | Hoàng hôn rực rỡ |
| **Gold** | Luxury Amber | #F59E0B | #B45309 | Sang trọng, đẳng cấp (Cấp 10+) |
| **Light** | Slate Light | #4F46E5 | #7C3AED | Sạch sẽ, tinh tế |

- **Văn bản (Typography Colors):**
    - **Tiêu đề:** `text-white` hoặc `text-slate-900` (độ tương phản 100%).
    - **Nội dung phụ:** `white/60` hoặc `slate-500` (giảm độ chói, dễ đọc).

## 3. Thành phần UI đặc trưng (Core Components)

### 🧩 Thẻ Giao dịch (Transaction Cards)
- Bo góc lớn (Rounded-3xl).
- Nền mờ (Background Blur).
- Icon đại diện cho danh mục với màu sắc riêng biệt.

### 🔘 Nút Hành động lơ lửng (Floating Action Button)
- Vị trí trung tâm thanh điều hướng (Tab Bar).
- Hiệu ứng đổ bóng nổi bật, tạo điểm nhấn cho chức năng chính.

### 👤 Nhận diện Cá nhân (User Identity)
- **Avatar Ring:** Vòng bo thay đổi màu sắc theo theme.
- **Aura Effects (Gamification):**
    - **Glow (Cấp 10):** Hào quang tĩnh bao quanh.
    - **Pulse (Cấp 20):** Hào quang co giãn nhịp nhàng (Animated).
    - **Legendary Pulse (Cấp 30):** Hiệu ứng rực rỡ nhất dành cho người dùng huyền thoại.

## 4. Tương tác & Chuyển động (Motion)
- **Thư viện:** React Native Reanimated.
- **Micro-interactions:** 
    - Hiệu ứng **Scale** khi nhấn (Tap).
    - Chuyển cảnh mượt mà giữa các Tab.
    - **Activity Indicators:** Hiệu ứng xoay tinh tế khi AI đang xử lý (Voice/OCR).

## 5. Thiết kế cho AI (AI-First UI)
- **OCR Overlay:** Khung quét hóa đơn có chỉ dẫn rõ ràng, vùng nhận diện tương phản cao.
- **Voice Modal:** Giao diện sóng âm (Waveform) sinh động khi đang nghe, phản hồi trạng thái xử lý tức thì.
- **AI Settings:** Bố cục danh mục model khoa học, đi kèm thông tin hạn mức sử dụng (Daily Quota).

---
[⬅️ Quay lại trang chủ](index.md)

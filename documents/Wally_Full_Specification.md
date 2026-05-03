# 🎨 Wally: Bản Đặc tả Toàn diện về Thiết kế & Giao diện (Full Specification)

Tài liệu này là sự hợp nhất giữa Hệ thống Thiết kế (Design System), Mô tả Tính năng và Đặc tả Kỹ thuật chi tiết của ứng dụng Wally.

---

## 💎 1. Hệ thống Thiết kế (Design System)

Wally được xây dựng trên ngôn ngữ thiết kế **Modern Glassmorphism**, kết hợp giữa sự sang trọng của hiệu ứng kính mờ và tính hiện đại của trí tuệ nhân tạo.

### Phong cách chủ đạo (Visual Style)
- **Glassmorphism:** Sử dụng các lớp nền mờ (Blur Intensity 20-100), độ trong suốt thấp kết hợp với viền (Border) mảnh 1px và đổ bóng (Shadow) nhẹ để tạo chiều sâu.
- **Luxury Aesthetic:** Tập trung vào sự tối giản, khoảng trắng hợp lý và hiệu ứng phát sáng (Glow/Aura) cao cấp.
- **Responsive Layout:** Thiết kế thích ứng linh hoạt trên cả Mobile và Tablet (Max-width 600px cho nội dung chính).

### Bảng màu (Color Palette)
Hệ thống sử dụng các bộ màu (Theme) được tinh chỉnh:

| Theme | Background | Primary Color | Secondary Color | Cảm hứng |
| :--- | :--- | :--- | :--- | :--- |
| **Ocean** | Indigo Dark | #6366F1 | #A855F7 | Đại dương sâu thẳm (Mặc định) |
| **Midnight**| Black Deep | #38BDF8 | #818CF8 | Bầu trời đêm huyền bí |
| **Forest** | Dark Green | #10B981 | #34D399 | Rừng xanh nhiệt đới |
| **Sunset** | Dark Purple | #F43F5E | #FB923C | Hoàng hôn rực rỡ |
| **Gold** | Luxury Amber | #F59E0B | #B45309 | Sang trọng (Cấp 10+) |
| **Light** | Slate Light | #4F46E5 | #7C3AED | Sạch sẽ, tinh tế |

### Typography
- **Tiêu đề chính:** `font-black` (Weight 900), `tracking-tight`.
- **Tiêu đề phụ/Nhãn:** `uppercase`, `tracking-widest`, thường ở độ mờ 60%.
- **Văn bản:** `text-slate-900` (Light mode) hoặc `text-white` (Dark mode).

---

## 🛠️ 2. Thành phần UI Chung (Core Components)

### 🧩 GlassCard
- Bo góc lớn: `rounded-3xl` (24px) hoặc `rounded-[32px]`.
- Nền mờ (Background Blur).
- Viền: `rgba(255,255,255,0.1)` (Dark) hoặc `rgba(0,0,0,0.1)` (Light).

### 🔘 Thanh Điều hướng (Floating Tab Bar)
- **Thiết kế:** Hình viên thuốc (Pill), Glassmorphic, lơ lửng cách đáy màn hình (~15-35px).
- **Tab Thêm (+):** Nút tròn Indigo nhô cao, đổ bóng màu rực rỡ.

### 👤 Nhận diện Cá nhân (User Identity)
- **Aura Effects:** Hào quang phát sáng quanh Avatar.
    - `Glow (Cấp 10)`: Hào quang tĩnh.
    - `Pulse (Cấp 20)`: Hào quang co giãn (Animated).
    - `Legendary (Cấp 30)`: Hiệu ứng rực rỡ nhất.

---

## 📊 3. Chi tiết các Màn hình & Tính năng

### 🏠 Dashboard (Trang chủ)
- **Header:** Chữ "Wally" lớn + Subtitle trạng thái ngân sách.
- **Summary Card:** Hiển thị tổng dư nợ (có nút ẩn/hiện) và tóm tắt Thu/Chi ngang.
- **Chart:** Biểu đồ cột `WeeklySpendingChart` hiển thị chi tiêu 7 ngày.
- **AI Card:** Thẻ thông minh (Khóa/Mở theo cấp độ) với hiệu ứng Gradient.
- **Assets Scroll:** Danh sách thẻ tài khoản cuộn ngang. Thẻ đầu tư/vàng hiển thị lợi nhuận %.
- **Recent Activity:** 5 giao dịch mới nhất trong thẻ GlassCard.

### 🧾 Transactions (Lịch sử)
- **Filters:** Chuyển đổi Cá nhân / Chia sẻ.
- **Navigation:** Chọn tháng bằng mũi tên Trái/Phải.
- **Grouping:** Giao dịch nhóm theo ngày với tiêu đề ngày có dấu "dot" màu.
- **Item:** Icon category nằm trong hộp màu, hiển thị note, tài khoản, giờ và số tiền (Xanh/Đỏ).

### 🏦 Accounts (Tài khoản & Tích lũy)
- **Goal Summary:** Thẻ tiến trình mục tiêu tài chính tổng quát.
- **Categories:** 3 nhóm (Tiêu dùng, Tiết kiệm, Tích lũy) có thể đóng/mở (Collapsible).
- **Detail:** Tài khoản tiết kiệm hiển thị ngày đáo hạn; Tích lũy hiển thị tỷ giá quy đổi thực tế.

### 📈 Reports (Báo cáo)
- **Pie Chart:** Phân bổ chi tiêu theo danh mục.
- **Details:** Mỗi danh mục hiển thị trong 1 GlassCard kèm thanh tiến trình màu tương ứng.
- **Total:** Tổng chi tiêu in đậm màu đỏ ở cuối biểu đồ.

### 👤 Profile (Trang cá nhân)
- **Identity:** Avatar hiệu ứng Aura, Badge cấp độ overlay.
- **XP Bar:** Thanh kinh nghiệm với hiệu ứng phát sáng (Glow) và % tiến trình.
- **Cloud Sync:** Quản lý đồng bộ Firebase và danh sách thiết bị đang đăng nhập.
- **Gamification:** Lối tắt vào kho Huy hiệu (Badges) và Phần thưởng (Rewards).

### ➕ Add Transaction (Thêm mới)
- **Quick Input:** Nút quét OCR (Hóa đơn) và Voice (Giọng nói AI) ở Header.
- **Form:** Nhập số tiền lớn, chọn Loại (Thu/Chi/Chuyển), Grid chọn danh mục và chọn Tài khoản.

---

## 🤖 4. Thiết kế cho AI (AI-First UI)
- **OCR Overlay:** Khung quét hóa đơn vùng nhận diện tương phản cao.
- **Voice Modal:** Giao diện sóng âm (Waveform) sinh động khi đang nghe.
- **AI Settings:** Cấu hình model Gemini & Gemma, hiển thị hạn mức sử dụng (Daily Quota).

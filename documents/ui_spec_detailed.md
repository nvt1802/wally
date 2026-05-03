# 📱 Mô tả Chi tiết Giao diện Wally (Full UI Specification)

Tài liệu này cung cấp các thông số kỹ thuật chi tiết nhất cho từng màn hình, bao gồm cấu trúc phân lớp (hierarchy), phong cách chữ (typography), màu sắc và tương tác.

---

## 🏗️ 1. Màn hình Dashboard (Trang chủ)
**Tệp tin:** `app/(tabs)/index.tsx`

### Cấu trúc từ trên xuống dưới:
1.  **Header (Tiêu đề):**
    - `Text`: "Wally" (Màu: `textColor`, Size: `4xl`, Font: `font-black`, Tracking: `tight`).
    - `Text`: "TRẠNG THÁI NGÂN SÁCH" (Màu: `subTextColor`, Size: `[11px]`, Font: `font-black`, Uppercase, Tracking: `[3px]`).
2.  **Thẻ Tổng hợp Số dư (Summary Card):**
    - `GlassCard` (Bo góc: `24px`).
    - Dòng trên: "TỔNG SỐ DƯ" + Icon Mắt (Ẩn/Hiện). Số dư lớn (`text-2xl`, `font-black`).
    - Dòng dưới (Row):
        - Bên trái: Cặp Thu/Chi. Thu (Xanh lá, `TrendingUp`), Chi (Đỏ, `TrendingDown`). Mỗi icon nằm trong vòng tròn màu tương ứng (opacity 20%).
        - Bên phải: Số dư còn lại trong tháng (Balance in month).
3.  **Biểu đồ Chi tiêu Tuần:**
    - Sử dụng `WeeklySpendingChart`.
    - Biểu đồ cột (Bar Chart) hiển thị chi tiêu 7 ngày. Trục X là tên ngày (EE), Trục Y là số tiền (đơn vị nghìn đồng).
4.  **Thẻ AI Insight:**
    - `GlassCard` (Bo góc: `32px`).
    - Nếu khóa (< Cấp 20): Icon `Brain` xám, có badge `Lock` nhỏ ở góc. Nội dung: "Dự báo tài chính AI" + "Đạt Cấp 20 để mở khóa".
    - Nếu mở: Gradient `Indigo` sang `Purple`. Icon `Zap` trắng. Nội dung: "AI đã sẵn sàng" + "Chạm để xem dự báo".
5.  **Phần Tài khoản & Tài sản:**
    - Tiêu đề: "TÀI KHOẢN & TÀI SẢN" (60% opacity). Nút "QUẢN LÝ" bên phải.
    - `ScrollView` ngang: Các thẻ kích thước `w-44` x `h-145`.
    - **Thẻ thường:** Icon danh mục nằm trong hộp màu (opacity 20%), tên tài khoản, số dư hiện tại.
    - **Thẻ Tích lũy (Vàng/Đầu tư):** Có thêm badge % lợi nhuận (Xanh/Đỏ), hiển thị số lượng (Lượng/Chỉ) và giá trị quy đổi.
6.  **Hoạt động Gần đây:**
    - Danh sách 5 mục. Mỗi mục:
        - Icon Category (Size 20, nằm trong box `rounded-xl`, opacity 15%).
        - Tên danh mục (Bold).
        - Tài khoản + Thời gian (Size nhỏ, mờ).
        - Số tiền (Font `black`, `+` hoặc `-`).

---

## 🧾 2. Màn hình Transactions (Lịch sử)
**Tệp tin:** `app/(tabs)/transactions.tsx`

### Cấu trúc:
1.  **Header:** Tiêu đề "LỊCH SỬ" + Subtitle "QUẢN LÝ CHI TIÊU".
2.  **Filter Shared:** Nút `Users` ở góc phải để lọc xem giao dịch cá nhân hoặc tất cả (ví chia sẻ).
3.  **Bộ chọn Tháng:** Hai nút mũi tên tròn (`ChevronLeft/Right`) kẹp giữa là tên Tháng/Năm (`text-lg`, `font-black`).
4.  **Thanh Tổng kết Tháng:** Thẻ GlassCard ngang hiển thị tóm tắt Thu/Chi và Số dư của tháng đang chọn.
5.  **Danh sách Giao dịch:**
    - Gom nhóm theo ngày (`Grouped by date`).
    - Tiêu đề ngày: Dot tròn nhỏ + Ngày (VD: "THỨ HAI, 04 THÁNG 5").
    - **Transaction Item:**
        - Bên trái: Icon (Chuyển khoản dùng `ArrowLeftRight`, thường dùng icon Category).
        - Giữa: Ghi chú (nếu có) hoặc tên Category. Dưới là tên Tài khoản + Giờ.
        - Phải: Số tiền và đơn vị "VND" (size 8, black, uppercase).
        - Icon Thùng rác nhỏ ở tận cùng bên phải để xóa nhanh.

---

## 🏦 3. Màn hình Accounts (Quản lý Tài khoản)
**Tệp tin:** `app/(tabs)/accounts.tsx`

### Cấu trúc:
1.  **Thẻ Mục tiêu (Goal Card):** Card lớn hiển thị tiến trình tổng thể của tất cả mục tiêu tài chính (Progress bar màu xanh).
2.  **Nhóm Tài khoản (Collapsible Sections):**
    - Gồm 3 nhóm: Tiêu dùng, Tiết kiệm, Tích lũy.
    - Mỗi nhóm có tiêu đề in hoa, icon Chevron để đóng/mở.
    - Nút `Plus (+)` nhỏ ở mỗi nhóm để thêm nhanh loại tài khoản đó.
3.  **Account Card:**
    - Hiển thị tên, icon và số dư.
    - **Tiết kiệm:** Có thêm thanh tiến trình thời gian (đã gửi bao lâu / kỳ hạn), hiển thị ngày đáo hạn dự kiến.
    - **Tích lũy:** Hiển thị số lượng tài sản và giá trị quy đổi theo tỷ giá mới nhất.

---

## 📈 4. Màn hình Reports (Báo cáo)
**Tệp tin:** `app/(tabs)/reports.tsx`

### Cấu trúc:
1.  **Bộ chọn Tháng:** Tương tự màn lịch sử.
2.  **Thẻ Biểu đồ Tròn (Pie Chart):**
    - Chiếm vị trí trung tâm. Hiển thị phân bổ chi tiêu.
    - Chú thích (Legend) nằm dưới biểu đồ: Danh mục + Số tiền.
    - Tổng chi tiêu hiển thị ở cuối thẻ với font lớn, màu đỏ.
3.  **Chi tiết Danh mục:**
    - Danh sách các thẻ. Mỗi thẻ hiển thị: Icon, Tên danh mục, % trên tổng chi, Số tiền.
    - `Progress Bar` nằm dưới cùng của mỗi thẻ, màu sắc theo danh mục.

---

## 👤 5. Màn hình Profile (Trang cá nhân & Cấp độ)
**Tệp tin:** `app/profile.tsx`

### Cấu trúc:
1.  **Thẻ Định danh (Identity Card):**
    - `Avatar`: Vòng tròn lớn. Nếu cấp cao (10, 20, 30) sẽ có vòng sáng (`Ring`) và hiệu ứng hào quang (`Aura`) chuyển động.
    - Badge Cấp độ (VD: "12") nằm đè lên góc dưới avatar.
    - Tên và Email.
2.  **Thanh Cấp độ (XP Bar):**
    - Hiển thị XP hiện tại / XP cần để lên cấp.
    - Thanh tiến trình có hiệu ứng gradient và phát sáng (`Glow`).
3.  **Thẻ Đồng bộ Đám mây (Cloud Sync):**
    - Icon Đám mây lớn. Trạng thái "Đã kết nối" hoặc "Đang đồng bộ".
    - Danh sách các thiết bị đang dùng chung tài khoản (Icon điện thoại, tên máy, OS).
4.  **Thẻ Gamification (Badges/Rewards):**
    - Hai thẻ vuông lớn: "Huy hiệu" và "Phần thưởng". Có hình ảnh Trophy/Award mờ ở nền.
5.  **Bảng hướng dẫn XP:** Danh sách các hành động giúp kiếm điểm (VD: Ghi giao dịch: +10 XP).

---

## ⚙️ 6. Màn hình Settings (Cài đặt)
**Tệp tin:** `app/(tabs)/settings.tsx`

### Cấu trúc:
1.  **Profile Header (Mini):** Hiển thị avatar nhỏ và trạng thái đồng bộ.
2.  **Quick Actions Grid:** Lưới 2 cột x 4 hàng các nút chức năng nhanh (Icon + Text).
3.  **Danh sách Cài đặt chi tiết:**
    - Nhóm theo "Nâng cao", "Bảo mật", "Hệ thống".
    - Mỗi mục có Icon màu sắc, Tiêu đề và Subtitle mô tả.
    - Mục Bảo mật có nút `Switch` để bật/tắt PIN và Vân tay.

---

## ➕ 7. Màn hình Add (Thêm giao dịch)
**Tệp tin:** `app/(tabs)/add.tsx`

### Cấu trúc:
1.  **Header:** Hai nút lớn ở trên cùng: `QUÉT HÓA ĐƠN` (Camera) và `NHẬP BẰNG GIỌNG NÓI` (Micro).
2.  **Form Nhập liệu:**
    - **Ô nhập số tiền:** Lớn nhất, font đậm.
    - **Chọn Loại:** Thu nhập / Chi tiêu / Chuyển khoản (Segmented control).
    - **Chọn Danh mục:** Grid các icon danh mục.
    - **Chọn Tài khoản:** Danh sách cuộn ngang các tài khoản hiện có.
    - **Thông tin khác:** Ngày tháng, Ghi chú.
3.  **Nút Lưu:** Nút lớn ở dưới cùng, màu Indigo.

---

## 🛠️ Thành phần UI Chung (Core Components)

### GlassCard
- `intensity`: 20 - 100.
- `borderWidth`: 1px.
- `borderColor`: `rgba(255,255,255,0.1)` (Dark) hoặc `rgba(0,0,0,0.1)` (Light).
- `shadow`: Đổ bóng nhẹ phía dưới.

### Tab Bar
- **Vị trí:** Cách đáy màn hình ~15px (Android) hoặc ~35px (iOS).
- **Thiết kế:** Hình viên thuốc (Pill), Glassmorphic, bo tròn tối đa.
- **Nút Plus:** Nằm giữa, nhô cao, màu Indigo rực rỡ.

### Typography (Sử dụng hệ thống Tailwind)
- `font-black`: Độ dày cao nhất (900).
- `tracking-widest`: Khoảng cách chữ lớn cho các tiêu đề phụ.
- `text-slate-900`: Màu văn bản chính cho Light mode.
- `text-white`: Màu văn bản chính cho Dark mode.

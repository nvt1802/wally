# 📱 Mô tả Giao diện Wally (UI Description)

Tài liệu này cung cấp mô tả chi tiết từng màn hình và thành phần giao diện của ứng dụng Wally để hỗ trợ việc tái tạo UI chính xác.

## 🎨 Ngôn ngữ Thiết kế: Modern Glassmorphism
Wally sử dụng phong cách **Glassmorphism** cao cấp với các đặc điểm:
- **Lớp nền (Backdrop):** Sử dụng `ImageBackground` với các hiệu ứng gradient mờ ảo (Ocean, Midnight, Sunset, Gold...).
- **Thành phần GlassCard:** Các thẻ nội dung có độ trong suốt (opacity 20-80%), hiệu ứng mờ (Blur Intensity 20-100), viền mảnh và bo góc lớn (24-36px).
- **Màu sắc:** Tương phản cao giữa văn bản (Trắng/Đen sâu) và nền. Sử dụng các màu accent rực rỡ cho icon và tiến trình.
- **Micro-interactions:** Hiệu ứng Scale khi chạm, Aura/Pulse cho các phần tử quan trọng (Avatar cấp cao).

---

## 🧭 Điều hướng Chính (Main Navigation)
Sử dụng thanh điều hướng phía dưới (Bottom Tab Bar) với thiết kế **Floating Glass Pill**:
- **Thiết kế:** Một thanh nhựa mờ bo tròn (Pill-shaped) lơ lửng phía trên đáy màn hình.
- **Các Tab (5 Tab):**
    1. **Tổng quan (Home):** Icon ngôi nhà.
    2. **Tài khoản (Wallet):** Icon ví tiền.
    3. **Thêm mới (+):** Nút tròn màu xanh Indigo nổi bật ở giữa, nhô cao hơn các tab khác.
    4. **Lịch sử (History):** Icon đồng hồ ngược.
    5. **Thêm (Menu):** Icon 3 gạch ngang.

---

## 📊 Chi tiết các Màn hình

### 1. Dashboard (Trang chủ)
- **Header:** Chữ "Wally" lớn bên trái, kèm dòng trạng thái ngân sách nhỏ bên dưới.
- **Thẻ Tổng dư nợ (Summary Card):**
    - Hiển thị "Tổng số dư" với nút ẩn/hiện (Eye icon).
    - Phân tích Thu/Chi tháng hiện tại theo hàng ngang.
    - Chênh lệch Thu-Chi hiển thị với màu sắc (Xanh nếu dư, Đỏ nếu âm).
- **Biểu đồ Chi tiêu tuần:** Biểu đồ cột đơn giản, hiển thị biến động chi tiêu 7 ngày gần nhất. Chạm để vào báo cáo chi tiết.
- **Thẻ AI Insights:** 
    - Trạng thái khóa: Hiển thị icon Brain + Khóa, yêu cầu LVL 20.
    - Trạng thái mở: Hiệu ứng Gradient Indigo, mời gọi xem dự báo tài chính.
- **Phần Tài khoản & Tài sản:** Danh sách thẻ cuộn ngang. Thẻ tích lũy vàng hiển thị giá trị quy đổi và % lợi nhuận.
- **Hoạt động gần đây:** Danh sách 5 giao dịch mới nhất trong thẻ GlassCard bo tròn.

### 2. Transactions (Lịch sử Giao dịch)
- **Bộ lọc:** Nút chuyển đổi (Toggle) giữa ví Cá nhân và ví Chia sẻ (Shared).
- **Thanh chọn tháng:** Mũi tên Trái/Phải để chuyển tháng, hiển thị tên tháng ở giữa.
- **Tóm tắt tháng:** Một thẻ GlassCard nhỏ hiển thị tổng Thu/Chi/Số dư của tháng đang xem.
- **Danh sách giao dịch:** 
    - Nhóm theo ngày (Date header).
    - Mỗi giao dịch hiển thị: Icon danh mục, Tên danh mục/Ghi chú, Tên tài khoản, Giờ, Số tiền (Xanh/Đỏ/Xanh dương cho Thu/Chi/Chuyển khoản).
    - Vuốt hoặc nhấn giữ để sửa/xóa.

### 3. Accounts (Tài khoản & Tích lũy)
- **Thẻ Mục tiêu (Goal Summary):** Hiển thị tiến trình hoàn thành các mục tiêu tài chính tổng quát.
- **Danh sách Nhóm tài khoản:**
    - **Tài khoản tiêu dùng:** Tiền mặt, Ngân hàng, Ví điện tử.
    - **Tài khoản tiết kiệm:** Hiển thị lãi suất, kỳ hạn, ngày đáo hạn. Có nút "Tất toán".
    - **Tích lũy (Đầu tư):** Nhóm theo loại tài sản (Vàng, Chứng khoán...). Hiển thị số lượng, giá mua và giá trị thực tế theo tỷ giá.
- **Form Thêm/Sửa:** BottomSheet chứa các trường nhập liệu động tùy theo loại tài khoản chọn.

### 4. Reports (Báo cáo Chi tiết)
- **Biểu đồ Tròn (Pie Chart):** Hiển thị tỷ lệ chi tiêu theo danh mục.
- **Chú thích (Legend):** Danh sách các danh mục kèm màu sắc và số tiền tương ứng.
- **Tổng chi tiêu:** Hiển thị con số lớn màu đỏ ở cuối biểu đồ.
- **Chi tiết Danh mục:** Danh sách các thẻ GlassCard, mỗi thẻ có thanh tiến trình (Progress bar) thể hiện % chi tiêu của danh mục đó trên tổng thể.

### 5. Profile (Cá nhân & Thành tựu)
- **Định danh (Identity):** 
    - Avatar lớn với vòng tròn màu sắc theo Cấp độ.
    - Hiệu ứng Aura (Hào quang) tỏa sáng cho người dùng Cấp 20+.
    - Tên người dùng, Email và Badge Cấp độ overlay trên avatar.
- **Tiến trình Cấp độ:** Thanh XP lớn hiển thị số kinh nghiệm hiện tại và mục tiêu lên cấp.
- **Đồng bộ Đám mây:** Trạng thái kết nối Firebase, thời gian đồng bộ cuối và danh sách các thiết bị đang đăng nhập.
- **Thành tựu & Phần thưởng:** Hai thẻ lớn dẫn vào kho Huy hiệu và Lộ trình phần thưởng.
- **XP Guide:** Bảng hướng dẫn cách kiếm XP (Ghi giao dịch, đạt mục tiêu...).

### 6. Settings (Cài đặt hệ thống)
- **Quick Actions:** Lưới icon (Grid) để truy cập nhanh: Tỷ giá vàng, Đồng bộ, Xuất dữ liệu, Ngôn ngữ, Giao diện, Thông báo.
- **Quản lý Nâng cao:** Danh sách các cài đặt chi tiết (Danh mục, Giao dịch định kỳ, Cấu hình AI Gemini/Gemma).
- **Bảo mật:** Toggle bật/tắt PIN Code và Sinh trắc học (Vân tay/Khuôn mặt).
- **Thông tin:** Chia sẻ ứng dụng, Giới thiệu về Wally.

### 7. Add Transaction (Thêm Giao dịch)
- **Header:** Nút quét OCR (Quét hóa đơn) và nút Thoại AI (Voice).
- **Form Nhập liệu:** 
    - Bàn phím số tích hợp hoặc ô nhập tiền lớn.
    - Chọn Danh mục (Icon grid).
    - Chọn Tài khoản.
    - Chọn Ngày và nhập Ghi chú.
    - Nút Lưu (Lưu giao dịch).

---

## 🛠 Các Thành phần UI Tái sử dụng (Core Components)

1. **GlassCard:** Thẻ nền mờ.
   - Props: `intensity` (độ mờ), `borderRadius` (độ bo góc), `children` (nội dung).
2. **StandardHeader:** Tiêu đề màn hình với font Black (900), chữ lớn, khoảng cách ký tự (letter-spacing) hẹp.
3. **ActionButton (FAB):** Nút Plus ở Tab Bar với hiệu ứng đổ bóng màu (Indigo Shadow).
4. **BottomSheet:** Cửa sổ trượt từ dưới lên cho các form nhập liệu hoặc tùy chọn nhanh.
5. **AuraEffect:** Hiệu ứng chuyển động bao quanh avatar dành cho người dùng "VIP/Legendary".

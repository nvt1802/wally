# ⚙️ Cài đặt & Tùy biến

Wally cung cấp khả năng cá nhân hóa mạnh mẽ để ứng dụng phù hợp với phong cách của từng người dùng.

## 1. Giao diện (Themes)
- **Các chế độ:**
    - **Sáng (Light):** Giao diện sạch sẽ, độ tương phản cao.
    - **Tối (Dark):** Tiết kiệm pin, dịu mắt.
    - **Glassmorphism:** Hiệu ứng kính mờ đặc trưng của dự án, tạo cảm giác cao cấp.
- **Quản lý:** `utils/theme.ts` cung cấp các hàm helper để xác định màu sắc và hình nền dựa trên theme đã chọn.

## 2. Quản lý Danh mục (Categories)
- **Vị trí:** `app/categories.tsx`
- **Tính năng:**
    - Thêm/Sửa/Xóa danh mục chi tiêu và thu nhập.
    - Hệ thống icon phong phú từ Lucide.
    - Bảng màu đa dạng giúp phân biệt các hạng mục trên biểu đồ.

## 3. Thông báo (Notifications)
- **Nhắc nhở hàng ngày:** Gửi thông báo vào khung giờ cố định để nhắc người dùng ghi chép chi tiêu.
- **Dịch vụ:** `services/NotificationService.ts` quản lý việc đăng ký và lập lịch thông báo thông qua `expo-notifications`.

## 4. Quản lý dữ liệu
- **Dọn dẹp bộ nhớ:** Xóa dữ liệu tạm hoặc reset database local.
- **Xuất dữ liệu:** Hỗ trợ xuất lịch sử giao dịch ra file (đang phát triển).

---
[⬅️ Quay lại trang chủ](index.md)

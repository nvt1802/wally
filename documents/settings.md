# ⚙️ Cài đặt & Tùy biến

Wally cung cấp khả năng cá nhân hóa mạnh mẽ để ứng dụng phù hợp với phong cách của từng người dùng.

## 1. Giao diện (Themes)
- **Các chế độ:**
    - **Sáng (Light):** Giao diện sạch sẽ, độ tương phản cao.
    - **Tối (Dark):** Tiết kiệm pin, dịu mắt.
    - **Glassmorphism:** Hiệu ứng kính mờ đặc trưng của dự án, tạo cảm giác cao cấp.
- **Quản lý:** `utils/theme.ts` cung cấp các hàm helper để xác định màu sắc và hình nền dựa trên theme đã chọn.
- **Tối ưu hóa:** Độ sáng của văn bản gợi ý (sub-text) đã được tinh chỉnh (white/60) để tăng độ tương phản trên các nền mờ Glassmorphism.

## 2. Ngôn ngữ (Localization)
- **Hỗ trợ:** Tiếng Việt (mặc định) và Tiếng Anh.
- **Thư viện:** `i18next`, `react-i18next`.
- **Cấu hình:** `locales/` chứa các file JSON định nghĩa nội dung dịch thuật.
- **Tính năng:** Tự động phát hiện ngôn ngữ hệ thống trong lần đầu khởi động và cho phép thay đổi thủ công trong phần cài đặt.

## 3. Quản lý Danh mục (Categories)
- **Vị trí:** `app/categories.tsx`
- **Tính năng:**
    - Thêm/Sửa/Xóa danh mục chi tiêu và thu nhập.
    - Hệ thống icon phong phú từ Lucide.
    - Bảng màu đa dạng giúp phân biệt các hạng mục trên biểu đồ.

## 4. Thông báo (Notifications)
- **Nhắc nhở hàng ngày:** Gửi thông báo vào khung giờ cố định để nhắc người dùng ghi chép chi tiêu.
- **Dịch vụ:** `services/NotificationService.ts` quản lý việc đăng ký và lập lịch thông báo thông qua `expo-notifications`.

## 5. Quản lý dữ liệu (Data Management)
- **Vị trí:** `app/data-management.tsx` (Truy cập từ Cài đặt)
- **Tính năng:**
    - **Sao lưu (Backup):** Xuất toàn bộ cơ sở dữ liệu SQLite hiện tại ra file `.db` để lưu trữ an toàn.
    - **Khôi phục (Restore):** Nhập lại file `.db` đã sao lưu để phục hồi toàn bộ dữ liệu giao dịch, tài khoản và cài đặt.
    - **Xuất CSV:** Chuyển đổi lịch sử giao dịch sang file CSV để sử dụng trong Excel hoặc Google Sheets.
    - **Danger Zone:** Tính năng xóa sạch toàn bộ dữ liệu trên máy để bắt đầu lại từ đầu.
- **Service:** `services/DataService.ts`.

## 6. Hồ sơ cá nhân (Profile & Gamification)
- **Vị trí:** `app/profile.tsx`
- **Tính năng:**
    - Quản lý danh tính người dùng và cấp độ (Level).
    - Xem tiến trình XP và các huy hiệu đã đạt được.
    - Tích hợp điều khiển đồng bộ Cloud.
    - **Đăng xuất an toàn:** Sử dụng `Dialog` component tùy chỉnh thay vì Alert hệ thống để xác nhận đăng xuất, đảm bảo trải nghiệm người dùng đồng nhất.

---
[⬅️ Quay lại trang chủ](index.md)

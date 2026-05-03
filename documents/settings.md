# ⚙️ Cài đặt & Tùy biến

Wally cung cấp khả năng cá nhân hóa mạnh mẽ để ứng dụng phù hợp với phong cách của từng người dùng.

## 1. Giao diện (Themes)
- **Các chế độ:**
    - **Sáng (Light):** Giao diện sạch sẽ, độ tương phản cao.
    - **Tối (Dark):** Tiết kiệm pin, dịu mắt.
    - **Vàng Kim (Gold Luxury):** Mở khóa khi đạt **Cấp 10**. Giao diện sang trọng với tông vàng rực rỡ.
    - **Đêm Khuya (Midnight Deep):** Mở khóa khi đạt **Cấp 30**. Giao diện tối huyền bí với chiều sâu không gian.
- **Themes**: Multiple premium glassmorphic themes (Ocean, Forest, Sunset, etc.)
- **AI Selection**: Users can choose their preferred AI model (Gemini 1.5, 2.5, 3, or Gemma 3) to optimize for speed, accuracy, or daily quota.

- **Tối ưu hóa**: Độ sáng của văn bản gợi ý (sub-text) đã được tinh chỉnh (white/60) để tăng độ tương phản trên các nền mờ Glassmorphism.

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
    - **Nhận diện Cá nhân:** Avatar hiển thị cấp độ và các hiệu ứng động (Glow, Pulse) thay đổi theo sự thăng tiến của người dùng.
    - **Tối giản hóa:** Giao diện được tinh giản, loại bỏ các chi tiết thừa để tập trung vào thông tin quan trọng nhất.
    - **Thành tựu:** Xem tiến trình XP và lộ trình phần thưởng.
    - **Đồng bộ Cloud:** Tích hợp điều khiển và quản lý thiết bị.
    - **Đăng xuất an toàn:** Sử dụng `Dialog` component tùy chỉnh để xác nhận, đảm bảo trải nghiệm đồng nhất.

## 7. Nhắc nhở theo Vị trí (Location Prompts)
- **Vị trí:** Cài đặt -> Thông báo
- **Tính năng:**
    - Sử dụng Geofencing để phát hiện khi người dùng rời khỏi khu vực mua sắm.
    - Gửi thông báo nhắc nhở ghi chép giao dịch ngay lập tức.
    - Cho phép lưu các địa điểm quan thuộc để nhắc nhở định kỳ.

## 8. Cấu hình AI nâng cao (AI Settings)
- **Vị trí:** `app/ai-settings.tsx`
- **Tính năng:**
    - Cho phép thay đổi linh hoạt giữa các dòng model: Gemini 1.5/2.5/3 Flash và Gemma 3 (4B, 12B, 27B).
    - Hiển thị thông tin hạn mức và gợi ý "Pro Tip" cho người dùng.
    - Cơ chế làm sạch JSON (Clean JSON) đảm bảo dữ liệu luôn được bóc tách chính xác kể cả với các model nhỏ.

---
[⬅️ Quay lại trang chủ](index.md)

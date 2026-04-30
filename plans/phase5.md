# Phase 5: Cloud Sync, Gamification & Widgets (Refined)

Hệ thống đồng bộ hóa đám mây, trải nghiệm người dùng (gamification) và tiện ích màn hình chính.

## 1. Tái cấu trúc Settings & Profile (UI/UX Premium)

- [x] **Profile Header Card:** Thiết kế thẻ Glassmorphism chuyên nghiệp.
  - [x] Hiển thị thông tin người dùng (Avatar, Email).
  - [x] Hiển thị Level và Thanh tiến trình XP (Experience Bar).
  - [x] **Cloud Sync UI:** Đưa trạng thái đồng bộ lên trên phần Thành tựu để dễ theo dõi.
- [x] **Cloud Sync Integration:**
  - [x] Nút "Đồng bộ" động trong Quick Actions (Settings).
  - [x] Tự động cập nhật thời gian đồng bộ lần cuối.

## 2. Hệ thống Thành tựu & Gamification (Cloud-Synced)

- [x] **Achievement Dashboard:** Nâng cấp màn hình `achievements.tsx`.
  - [x] Giao diện dạng danh sách (List Layout) cao cấp.
  - [x] Thanh tiến trình full-width cho từng huy hiệu.
  - [x] Hiển thị trạng thái "Đã mở khóa" và "Chưa đạt" rõ ràng.
- [x] **Logic Gamification:**
  - [x] Khởi tạo bộ Huy hiệu mặc định.
  - [x] Tự động cộng XP khi thêm giao dịch/mục tiêu.
  - [x] Hệ thống Level-up với thông báo (Alert) đa ngôn ngữ.

## 3. Widget Tiện ích (Home Screen Widgets)

- [x] **Balance Widget:** Widget hiển thị số dư tổng quát.
- [x] **Quick Action Widget:** Widget chứa các nút tắt (Thêm chi tiêu, Thêm thu nhập).

## 4. Tối ưu hóa UI & Đa ngôn ngữ (i18n)

- [x] **Full i18n:** Bản địa hóa 100% trang Hồ sơ cá nhân và Thành tựu (bao gồm cả tên/mô tả huy hiệu).
- [x] **Custom Dialog:** Sử dụng `Dialog` component thay thế Alert hệ thống khi Đăng xuất.
- [x] **UI Brightness:** Tăng độ sáng văn bản gợi ý (hint text) trên toàn ứng dụng để tăng khả năng đọc.
- [x] **Stability:** Sửa các lỗi JSX tag và TypeScript overload cho i18n.

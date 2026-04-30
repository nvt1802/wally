# 🏆 Thành tựu & Cấp độ (Achievements & Gamification)

Hệ thống Gamification của Wally giúp người dùng có thêm động lực trong việc quản lý tài chính thông qua các thử thách và phần thưởng ảo.

## 1. Hệ thống Cấp độ (Leveling System)
- **Cơ chế:** Người dùng nhận được điểm kinh nghiệm (XP) cho các hoạt động tích cực trong ứng dụng.
- **Quy tắc tính XP:**
    - Ghi chép giao dịch: +10 XP.
    - Hoàn thành mục tiêu: +100 XP.
    - Mở khóa huy hiệu: 50 - 1000 XP (tùy độ khó).
    - Điểm danh hàng ngày: +10 XP.
- **Lên cấp:** Khi đạt đủ XP cần thiết cho level hiện tại (Level * 100), người dùng sẽ được thăng cấp và nhận thông báo chúc mừng.

## 2. Danh sách Huy hiệu (Badges)
Huy hiệu được tổ chức thành các loại thử thách khác nhau:
- **Giao dịch:** Ghi chép giao dịch đầu tiên, đạt mốc 50 giao dịch.
- **Tiết kiệm:** Đạt mốc tiết kiệm 1M, 10M.
- **Kỷ luật:** Duy trì chuỗi ghi chép liên tục (Streak) 7 ngày, 30 ngày.
- **Thiết lập:** Tạo mục tiêu tài chính đầu tiên.

## 3. Giao diện Thành tựu (Achievements UI)
- **Vị trí:** `app/achievements.tsx` (Truy cập từ Hồ sơ).
- **Thiết kế:**
    - Sử dụng bố cục danh sách (List Layout) cao cấp.
    - Thanh tiến trình full-width cho từng thử thách chưa hoàn thành.
    - Hiệu ứng huy hiệu mở khóa (Glow & Colors) sử dụng theme primary color.
- **Đa ngôn ngữ:** Toàn bộ tên và mô tả huy hiệu được bản địa hóa 100%.

## 4. Kỹ thuật (Technical Details)
- **Database:** Bảng `achievements` và `user_progress` trong SQLite.
- **Service:** `services/AchievementService.ts` quản lý logic cộng điểm, kiểm tra điều kiện mở khóa và xử lý streak.
- **Đồng bộ Cloud:** Tiến trình XP và trạng thái huy hiệu được tự động đồng bộ lên Firebase Firestore để bảo toàn dữ liệu khi đổi thiết bị.

---
[⬅️ Quay lại trang chủ](index.md)

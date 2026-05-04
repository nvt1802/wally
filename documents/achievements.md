# 🏆 Thành tựu & Cấp độ (Achievements & Gamification)

Hệ thống Gamification của Wally giúp người dùng có thêm động lực trong việc quản lý tài chính thông qua các thử thách và phần thưởng ảo.

## 1. Hệ thống Cấp độ (Leveling System)
- **Cơ chế:** Người dùng nhận được điểm kinh nghiệm (XP) cho các hoạt động tích cực trong ứng dụng.
- **Quy tắc tính XP:**
    - Ghi chép giao dịch: +10 XP (Cơ bản) + 1 XP cho mỗi 10.000đ.
    - Hoàn thành mục tiêu: +100 XP.
    - Mở khóa huy hiệu: 50 - 1000 XP (tùy độ khó).
    - Điểm danh hàng ngày: +10 XP.
- **Lên cấp:** Khi đạt đủ XP cần thiết cho level hiện tại (Level * 100), người dùng sẽ được thăng cấp và nhận thông báo chúc mừng kèm phần thưởng độc quyền.

## 2. Hệ thống Nhận diện (User Identity)
Hệ thống nhận diện thay đổi động dựa trên cấp độ của người dùng để thể hiện đẳng cấp thông qua các hiệu ứng thị giác (Visual Effects):
- **Cấp 1-9 (Thành viên):** Vòng bo Avatar (Avatar Ring) cơ bản với màu sắc theo theme.
- **Cấp 10-19 (Thành thạo):** Hiệu ứng **Hào quang Tỏa sáng (Glow)** tĩnh bao quanh avatar.
- **Cấp 20-29 (Chuyên gia):** Hiệu ứng **Nhịp thở Năng lượng (Pulse)** - vòng hào quang co giãn và thay đổi độ mờ nhịp nhàng.
- **Cấp 30+ (Huyền thoại):** Hiệu ứng **Hào quang Huyền thoại (Intense Pulse)** - tỏa sáng rực rỡ kết hợp nhịp thở đẳng cấp nhất.
- **Level Badge:** Số cấp độ hiển thị tại góc dưới bên phải avatar, huy hiệu thứ hạng ở góc trên bên trái đã được loại bỏ để tối giản và tập trung vào hiệu ứng hào quang.

## 3. Lộ trình Phần thưởng (Rewards Roadmap)
Người dùng mở khóa các tính năng và hiệu ứng đặc biệt theo từng cột mốc:
- **Cấp 2:** Mở khóa **Vòng bo Cấp độ** (Avatar Ring).
- **Cấp 5:** Mở khóa **Bộ Icon Màu sắc** cho Tài khoản.
- **Cấp 10:** Mở khóa hiệu ứng **Hào quang Rạng rỡ** (Glow).
- **Cấp 15:** Mở khóa giao diện **Gold Luxury**.
- **Cấp 20:** Mở khóa tính năng **Dự báo Chi tiêu AI**.
- **Cấp 25:** Mở khóa hiệu ứng **Nhịp thở Năng lượng** (Pulse).
- **Cấp 30:** Mở khóa hiệu ứng **Hào quang Huyền thoại** (Intense Pulse).
- **Cấp 50:** Mở khóa giao diện **Midnight Deep**.


## 4. Danh sách Huy hiệu (Badges)
Huy hiệu được tổ chức thành các loại thử thách khác nhau:
- **Giao dịch:** Ghi chép giao dịch đầu tiên, đạt mốc 50 giao dịch.
- **Tiết kiệm:** Đạt mốc tiết kiệm 1M, 10M.
- **Kỷ luật:** Duy trì chuỗi ghi chép liên tục (Streak) 7 ngày, 30 ngày.
- **Thiết lập:** Tạo mục tiêu tài chính đầu tiên.

## 5. Giao diện Thành tựu (Achievements UI)
- **Vị trí:** `app/badges.tsx` (Truy cập từ Hồ sơ).
- **Thiết kế:**
    - Sử dụng bố cục danh sách (List Layout) cao cấp.
    - Thanh tiến trình full-width cho từng thử thách chưa hoàn thành.
    - Hiệu ứng huy hiệu mở khóa (Glow & Colors) sử dụng theme primary color.
- **Đa ngôn ngữ:** Toàn bộ tên và mô tả huy hiệu được bản địa hóa 100%.

## 6. Kỹ thuật (Technical Details)
- **Database:** Bảng `achievements` và `user_progress` trong SQLite.
- **Service:** `services/AchievementService.ts` quản lý logic cộng điểm, kiểm tra điều kiện mở khóa và xử lý streak.
- **Đồng bộ Cloud:** Tiến trình XP và trạng thái huy hiệu được tự động đồng bộ lên Firebase Firestore để bảo toàn dữ liệu khi đổi thiết bị.

---
[⬅️ Quay lại trang chủ](index.md)

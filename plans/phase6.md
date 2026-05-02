# Phase 6: Hệ thống Phần thưởng & Đặc quyền (User Rewards & Gamification) - Tuần 6

Giai đoạn này tập trung vào việc hiện thực hóa các nỗ lực của người dùng bằng những phần thưởng cụ thể, giúp tăng tỷ lệ giữ chân người dùng (retention) và tạo ra trải nghiệm sử dụng thú vị hơn.

## 🎁 1. Hệ thống Quà tặng thăng cấp (Level-up Milestones)

- **Mục tiêu:** Tạo ra các cột mốc quan trọng để người dùng phấn đấu.
- **Tính năng chi tiết:**
  - **Mốc cấp độ:** Định nghĩa phần thưởng cho các mốc: 5, 10, 25, 50, 100.
  - **Thông báo thăng cấp:** Một Modal rực rỡ với hiệu ứng pháo hoa (Confetti) khi người dùng đạt cấp độ mới.
  - **Tự động mở khóa:** Khi đạt cấp độ, hệ thống tự động mở khóa các tính năng hoặc vật phẩm tương ứng.

## 🎨 2. Kho phần thưởng độc quyền (Exclusive Rewards Store)

- **Mục tiêu:** Cung cấp các giá trị thẩm mỹ và chức năng cao cấp.
- **Các loại phần thưởng:**
  - **Premium Themes:** Các giao diện Glassmorphism đặc biệt (Gold Luxury, Cyberpunk, Forest Zen) chỉ mở khóa khi đạt Level 10+.
  - **Icon Sets:** Bộ icon 3D hoặc bộ icon màu sắc cho tài khoản và danh mục.
  - **Huy hiệu Danh dự (Status Badges):** Hiển thị bên cạnh tên người dùng (Vd: "Tỷ phú tập sự", "Bậc thầy quản lý").
- **Kỹ thuật triển khai:**
  - Thêm bảng `user_rewards` để theo dõi các vật phẩm đã mở khóa.
  - Cập nhật `useSettingsStore` để hỗ trợ các theme bị khóa.

## 🏆 3. Hệ thống Danh hiệu & Đặc quyền (Titles & Perks)

- **Mục tiêu:** Tăng tính cá nhân hóa và vị thế của người dùng trong ứng dụng.
- **Tính năng chi tiết:**
  - **Chọn danh hiệu:** Người dùng có thể chọn 1 danh hiệu đã mở khóa để hiển thị trên Profile.
  - **Đặc quyền chức năng:** Ví dụ: Level 20 được mở khóa tính năng "Dự báo chi tiêu AI" hoặc "Xuất báo cáo PDF nâng cao".
- **Kỹ thuật triển khai:**
  - Logic kiểm tra điều kiện thăng cấp và tặng thưởng trong `AchievementService`.
  - UI quản lý danh hiệu trong trang Profile.

## 📊 4. Kỹ thuật & Đồng bộ

- **Cơ sở dữ liệu:**
  - `ALTER TABLE user_progress ADD COLUMN unlocked_rewards TEXT;` (Lưu dưới dạng JSON string).
- **Đồng bộ Cloud:**
  - Đảm bảo trạng thái phần thưởng được đồng bộ để người dùng không bị mất khi đổi thiết bị.
- **Localization:**
  - Bổ sung các phím dịch cho tên phần thưởng và danh hiệu trong `vi.json` và `en.json`.

## 🛠️ 5. Lộ trình triển khai Chi tiết (Detailed Execution Plan)

### 📍 Giai đoạn 5.1: Hoàn thiện Lộ trình (Milestone Finalization) [DONE]

- **Cập nhật `constants/rewards.ts`:**
  - Lvl 2: Huy hiệu "Tập sự Tài chính" (badge: apprentice)
  - Lvl 5: Bộ Icon màu sắc (icon_pack: color_pack_1)
  - Lvl 10: Giao diện **Gold Luxury** (theme: gold)
  - Lvl 15: Huy hiệu "Chuyên gia Tiết kiệm" (badge: saver_pro)
  - Lvl 20: Tính năng **Dự báo Chi tiêu AI** (feature: ai_forecast)
  - Lvl 30: Giao diện **Midnight Deep** (theme: midnight)
  - Lvl 50: Danh hiệu "Triệu phú Wally" (badge: wally_millionaire)

### 📍 Giai đoạn 5.2: Logic mở khóa & Áp dụng (Unlock Logic) [DONE]

- **Hệ thống Theme:**
  - Cập nhật `useSettingsStore` để kiểm tra `unlocked_rewards` trước khi áp dụng theme `gold` hoặc `midnight`.
  - Hiển thị biểu tượng ổ khóa 🔒 trong trang Cài đặt Giao diện cho các mục chưa đạt cấp độ.
- **Tính năng AI Forecast:**
  - Thêm middleware hoặc check-logic trong trang Dashboard/Báo cáo để hiển thị thông báo "Đạt Level 20 để mở khóa" nếu chưa có.
- **Hệ thống Huy hiệu:**
  - Tự động gán Huy hiệu vào danh sách `achievements` khi đạt mốc.

### 📍 Giai đoạn 5.3: Trải nghiệm người dùng (UX Polish) [DONE]

- **Modal thăng cấp:**
  - Hiển thị chính xác phần thưởng vừa nhận được trong `LevelUpModal`.
  - Nút "Sử dụng ngay" (Vd: Áp dụng theme mới vừa mở khóa).

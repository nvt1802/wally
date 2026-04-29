# 🎯 Mục tiêu tiết kiệm (Savings Goals)

Module này giúp người dùng thiết lập lộ trình tài chính cụ thể, tạo động lực tích lũy cho các kế hoạch trong tương lai như mua sắm, du lịch hay dự phòng.

## 1. Màn hình Mục tiêu (Goals)
- **Vị trí:** `app/goals.tsx`
- **Chức năng chính:**
    - Liệt kê danh sách các mục tiêu đang thực hiện và đã hoàn thành.
    - Hiển thị tiến độ bằng thanh phần trăm sinh động (Animated Progress Bar).
    - Phân loại mục tiêu theo màu sắc và icon để dễ nhận diện.

## 2. Quản lý mục tiêu
- **Khởi tạo mục tiêu:**
    - Tên mục tiêu (VD: Mua Macbook, Du lịch Nhật Bản).
    - Số tiền cần đạt được.
    - Ngày dự kiến hoàn thành (Hệ thống sẽ tính toán số tiền cần tiết kiệm mỗi ngày/tháng).
- **Cập nhật tiến độ:**
    - Giao dịch loại "Tiết kiệm" hoặc chuyển khoản vào tài khoản tích lũy sẽ tự động được ghi nhận vào mục tiêu.
    - Cho phép nạp tiền thủ công vào từng mục tiêu cụ thể.

## 3. Trải nghiệm người dùng (UX Premium)
- Sử dụng hiệu ứng chuyển động mượt mà từ `react-native-reanimated` khi thanh tiến độ thay đổi.
- Thông báo chúc mừng khi mục tiêu hoàn thành 100%.

---
[⬅️ Quay lại trang chủ](index.md)

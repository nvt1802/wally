# 🏠 Giao dịch & Dashboard

Module này là trái tim của Wally, nơi người dùng tương tác nhiều nhất để quản lý dòng tiền hàng ngày.

## 1. Màn hình Tổng quan (Dashboard)
- **Vị trí:** `app/(tabs)/index.tsx`
- **Chức năng:**
    - Hiển thị số dư tổng quát (Thu nhập - Chi tiêu).
    - Biểu đồ chi tiêu hàng tuần giúp theo dõi nhanh biến động.
    - Danh sách các giao dịch gần đây.
    - Truy cập nhanh vào quản lý tài khoản và báo cáo.

## 2. Ghi chép giao dịch (Add Transaction)
- **Vị trí:** `app/(tabs)/add.tsx`
- **Các loại giao dịch:**
    - **Chi tiêu (Expense):** Giảm số dư tài khoản.
    - **Thu nhập (Income):** Tăng số dư tài khoản.
    - **Chuyển khoản (Transfer):** Di chuyển tiền giữa các tài khoản (ví dụ: rút tiền từ ngân hàng về ví).
- **Tính năng đặc biệt:**
    - Chọn ngày tùy chỉnh qua DateTimePicker.
    - Phân loại theo danh mục (Categories).
    - Gắn thẻ tài khoản nguồn/đích.
    - Ghi chú chi tiết cho từng khoản.

## 3. Lịch sử giao dịch (History)
- **Vị trí:** `app/(tabs)/transactions.tsx`
- **Tính năng:**
    - Xem toàn bộ lịch sử theo tháng.
    - Tìm kiếm giao dịch theo từ khóa (ghi chú, số tiền).
    - Lọc nhanh theo loại giao dịch hoặc danh mục.
    - Xóa giao dịch (tự động hoàn trả/trừ số dư tài khoản tương ứng).

---
[⬅️ Quay lại trang chủ](index.md)

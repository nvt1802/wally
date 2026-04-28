# 💳 Tài khoản & Tài sản

Wally không chỉ quản lý tiền mặt mà còn hỗ trợ theo dõi các loại tài sản đa dạng như tài khoản ngân hàng, vàng và các khoản tiết kiệm có lãi suất.

## 1. Quản lý Tài khoản (Accounts)
- **Vị trí:** `app/(tabs)/accounts.tsx`
- **Các loại tài khoản hỗ trợ:**
    - **Tài khoản thường:** Ví tiền mặt, tài khoản ngân hàng, thẻ tín dụng.
    - **Tài khoản Vàng:** Tự động quy đổi giá trị dựa trên số lượng chỉ vàng và giá thị trường.
    - **Tài khoản Tiết kiệm:** Hỗ trợ tính toán lãi suất dự kiến.

## 2. Theo dõi Giá Vàng
- **Chức năng:** Cho phép cập nhật giá vàng mua vào/bán ra thủ công hoặc theo dõi biến động giá trị tài sản vàng theo thời gian thực.
- **Tùy chỉnh:** Người dùng có thể cập nhật giá vàng nhanh qua nút cấu hình trong màn hình Cài đặt.

## 3. Tiết kiệm & Lãi suất (Savings)
- **Cơ chế tính lãi:** 
    - Công thức: `Tiền lãi = Tiền gốc * Lãi suất (%) * Số ngày thực tế / 365`.
    - Tự động tất toán: Hệ thống kiểm tra ngày đáo hạn để cộng tiền lãi vào số dư tài khoản khi đến hạn.
- **Minh họa:** Biểu đồ tăng trưởng tài sản giúp người dùng có cái nhìn dài hạn về kế hoạch tài chính.

## 4. Quản lý số dư
- Mọi giao dịch tạo ra đều tác động trực tiếp đến số dư của tài khoản được chọn. Khi xóa giao dịch, hệ thống sẽ thực hiện "rollback" số dư để đảm bảo tính chính xác của dữ liệu.

---
[⬅️ Quay lại trang chủ](index.md)

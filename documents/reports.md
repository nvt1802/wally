# 📊 Báo cáo & Phân tích

Module báo cáo cung cấp các công cụ trực quan giúp người dùng hiểu rõ thói quen chi tiêu và tình hình sức khỏe tài chính.

## 1. Màn hình Báo cáo (Reports)
- **Vị trí:** `app/reports.tsx`
- **Các thành phần chính:**
    - **Thống kê tổng quát:** Tổng thu và tổng chi trong tháng được chọn.
    - **Phân bổ chi tiêu (Pie Chart):** Biểu đồ hình tròn hiển thị tỷ lệ phần trăm chi tiêu cho từng danh mục (Ăn uống, Mua sắm, Di chuyển...).
    - **Xu hướng hàng ngày (Bar Chart):** Biểu đồ cột thể hiện số tiền chi tiêu qua từng ngày trong tháng, giúp nhận diện các thời điểm chi tiêu đột biến.

## 2. Phân tích chi tiết danh mục
- Danh sách các hạng mục được sắp xếp theo thứ tự số tiền chi tiêu giảm dần.
- Hiển thị tỷ lệ % đóng góp của từng hạng mục vào tổng quỹ chi tiêu.

## 3. Bộ lọc thời gian
- Người dùng có thể dễ dàng chuyển đổi giữa các tháng để so sánh hiệu quả quản lý tài chính theo thời gian.
- Dữ liệu được truy vấn trực tiếp từ SQLite local và đồng bộ với Cloud.

---
[⬅️ Quay lại trang chủ](index.md)

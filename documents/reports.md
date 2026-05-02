# 📊 Báo cáo & Phân tích

Module báo cáo cung cấp các công cụ trực quan giúp người dùng hiểu rõ thói quen chi tiêu và tình hình sức khỏe tài chính.

## 1. Màn hình Báo cáo (Reports)
- **Vị trí:** `app/reports.tsx`
- **Các thành phần chính:**
    - **Thống kê tổng quát:** Tổng thu và tổng chi trong tháng được chọn, sử dụng định dạng tiền tệ chuyên nghiệp (VD: 1.000.000₫).
    - **Phân bổ chi tiêu (Pie Chart):** Biểu đồ hình tròn hiển thị tỷ lệ phần trăm. Chú thích (Legend) được tối ưu hóa đặt ở bên dưới biểu đồ để hiển thị rõ ràng trên màn hình dọc, bao gồm cả tên danh mục và số tiền đã định dạng.
    - **Xu hướng hàng ngày (Bar Chart):** Biểu đồ cột thể hiện số tiền chi tiêu qua từng ngày trong tháng.

## 2. Phân tích nâng cao (Advanced Insights)
- **So sánh tháng:** Hiển thị phần trăm tăng/giảm so với tháng trước cho cả Thu nhập và Chi tiêu.
- **Biểu đồ xu hướng (Line Chart):** So sánh đường chi tiêu tháng này với trung bình các tháng trước.
- **Phân tích giờ cao điểm:** Thống kê tự động khung giờ thường xuyên phát sinh giao dịch lớn nhất.

## 3. Dự báo Tài chính AI (AI Financial Forecast)
Tính năng độc quyền được mở khóa khi người dùng đạt **Cấp 20**:
- **Cơ chế:** Sử dụng mô hình **Gemini AI** để phân tích lịch sử giao dịch.
- **Tính năng chính:**
    - **Dự báo cuối tháng:** Ước tính tổng số tiền bạn sẽ tiêu vào cuối tháng.
    - **Lời khuyên thông minh:** Gợi ý cắt giảm các khoản chi không cần thiết.
- **Vị trí:** Hiển thị trực tiếp trên Dashboard và trang Báo cáo chi tiết.

## 4. Phân tích chi tiết danh mục
- Danh sách các hạng mục được sắp xếp theo thứ tự số tiền chi tiêu giảm dần.
- **Visual Progress Bars:** Mỗi danh mục được trang bị thanh tiến trình trực quan thể hiện tỷ trọng chi tiêu, giúp người dùng nắm bắt nhanh tình hình tài chính.
- **Định dạng chuẩn:** Toàn bộ số tiền hiển thị đều tuân thủ quy tắc định dạng tiền tệ của hệ thống (Currency Formatting).

## 5. Bộ lọc thời gian
- Người dùng có thể dễ dàng chuyển đổi giữa các tháng để so sánh hiệu quả quản lý tài chính theo thời gian.
- Dữ liệu được truy vấn trực tiếp từ SQLite local và đồng bộ với Cloud.

---
[⬅️ Quay lại trang chủ](index.md)

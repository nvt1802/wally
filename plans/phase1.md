# Phase 1: Phân Tích Thông Minh (Smart Analysis) - Tuần 1

## 📊 1. Báo cáo chuyên sâu (Advanced Insights)
- **Mục tiêu:** Cung cấp cái nhìn đa chiều về dòng tiền, giúp người dùng hiểu rõ hành vi tài chính.
- **Tính năng chi tiết:**
    - **So sánh tháng:** Hiển thị phần trăm tăng/giảm so với tháng trước cho cả Thu nhập và Chi tiêu.
    - **Biểu đồ xu hướng (Line Chart):** So sánh đường chi tiêu tháng này với trung bình các tháng trước.
    - **Phân tích giờ cao điểm:** Thống kê xem người dùng thường chi tiêu nhiều nhất vào khung giờ nào hoặc thứ mấy trong tuần.
- **Kỹ thuật triển khai:**
    - Cập nhật `app/reports.tsx`.
    - Sử dụng `LineChart` từ `react-native-chart-kit`.
    - Viết thêm hàm helper tính toán thống kê trong `useTransactionStore.ts`.

## 🎯 2. Mục tiêu tiết kiệm (Savings Goals)
- **Mục tiêu:** Giúp người dùng có lộ trình và động lực tiết kiệm cho các kế hoạch tương lai.
- **Tính năng chi tiết:**
    - **Khởi tạo mục tiêu:** Tên mục tiêu (Mua xe, Du lịch), Số tiền mục tiêu, Ngày dự kiến hoàn thành.
    - **Thanh tiến độ (Animated Progress):** Hiển thị trực quan mức độ hoàn thành với hiệu ứng chuyển động mượt mà.
    - **Nạp tiền vào mục tiêu:** Giao dịch "Tiết kiệm" sẽ tự động được cộng vào mục tiêu đã chọn.
- **Kỹ thuật triển khai:**
    - Tạo bảng `goals` trong SQLite và Firestore.
    - Tạo màn hình `app/goals.tsx`.
    - Sử dụng `react-native-reanimated` cho các hiệu ứng UI Premium.

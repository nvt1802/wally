# Phase 2: Tự Động Hóa & Tiện Ích (Utility & Automation) - Tuần 2

## 🔄 1. Giao dịch định kỳ (Recurring Transactions)
- **Mục tiêu:** Tự động hóa các khoản thu/chi cố định hàng tháng để tiết kiệm thời gian nhập liệu.
- **Tính năng chi tiết:**
    - **Thiết lập chu kỳ:** Hàng ngày, hàng tuần, hàng tháng (Ví dụ: Tiền nhà ngày 5 hàng tháng).
    - **Quản lý Subscriptions:** Theo dõi các gói dịch vụ như Netflix, Spotify, iCloud.
    - **Thông báo nhắc nhở:** Gửi notification trước khi giao dịch tự động được tạo để người dùng kiểm soát.
- **Kỹ thuật triển khai:**
    - Tạo bảng `recurring_transactions`.
    - Viết Worker trong `SyncService` để kiểm tra và tự động insert giao dịch khi đến hạn.
    - Sử dụng `expo-notifications` để thông báo cho người dùng.

## 🏷️ 2. Tự động phân loại (Smart Categorization)
- **Mục tiêu:** Tự động gợi ý hoặc chọn danh mục dựa trên nội dung ghi chú.
- **Tính năng chi tiết:**
    - **Keyword Matching:** Tự động nhận diện "Grab" -> Di chuyển, "Phở" -> Ăn uống.
    - **Smart Memory:** Ghi nhớ lựa chọn danh mục gần nhất cho cùng một từ khóa ghi chú của người dùng.
- **Kỹ thuật triển khai:**
    - Xây dựng map từ khóa phổ biến.
    - Tích hợp logic xử lý trong màn hình `app/(tabs)/add.tsx`.

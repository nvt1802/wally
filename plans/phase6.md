# Phase 6: Tiện ích Mua sắm & Quản lý Nợ (Shopping & Debt Management) - Tuần 6

Giai đoạn này tập trung vào các tính năng thực dụng giúp người dùng quản lý kế hoạch chi tiêu từ khâu dự định và giải quyết các vấn đề tài chính cá nhân trong các mối quan hệ xã hội.

## 🛒 1. Danh sách mua sắm thông minh (Smart Shopping List)
- **Mục tiêu:** Chuyển đổi từ dự định mua sắm sang giao dịch thực tế một cách nhanh chóng.
- **Tính năng chi tiết:**
    - **Lập danh sách:** Tạo danh sách các món đồ cần mua (Gạo, Sữa, Trứng...).
    - **Ước tính ngân sách:** Nhập giá dự kiến để xem tổng số tiền cần mang theo.
    - **Chuyển đổi giao dịch:** Sau khi mua xong, nhấn "Hoàn thành" để tự động tạo một giao dịch chi tiêu trong ví đã chọn, đính kèm danh sách món đồ vào phần ghi chú.
- **Kỹ thuật triển khai:**
    - Tạo bảng `shopping_lists` và `shopping_items`.
    - Logic chuyển đổi trạng thái từ `List` sang `Transaction`.

## 🏦 2. Quản lý Nợ & Cho vay (Advanced Debt Tracker)
- **Mục tiêu:** Theo dõi chi tiết các khoản vay mượn với bạn bè và người thân.
- **Tính năng chi tiết:**
    - **Phân loại nợ:** "Ai nợ tôi" (Phải thu) và "Tôi nợ ai" (Phải trả).
    - **Quản lý đối tượng:** Lưu tên và thông tin liên lạc của người nợ/chủ nợ.
    - **Nhắc nợ thông minh:** Tích hợp nút gửi tin nhắn nhanh qua Zalo/SMS với nội dung soạn sẵn: "Chào [Tên], đừng quên khoản nợ [Số tiền] cho [Lý do] nhé. Số tài khoản của mình là...".
- **Kỹ thuật triển khai:**
    - Tạo bảng `debts` liên kết với danh bạ hoặc bảng `contacts` riêng.
    - Tích hợp `react-native-share` hoặc Linking để gửi tin nhắn.

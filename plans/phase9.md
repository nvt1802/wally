# Phase 9: Tự động hóa Giao dịch qua Thông báo Ngân hàng (Bank Notification Automation)

Giai đoạn này tập trung vào việc tăng cường trải nghiệm người dùng bằng cách tự động nhận diện các giao dịch tài chính từ thông báo của các ứng dụng ngân hàng và ví điện tử, giúp giảm thiểu việc nhập liệu thủ công.

## 📡 1. Cơ chế Lắng nghe Thông báo (Notification Listener Service)

- **Mục tiêu:** Cho phép Wally "nghe" được các thông báo mới đến trên thiết bị Android.
- **Tính năng chi tiết:**
  - **Dịch vụ nền:** Triển khai `NotificationListenerService` trên Android để thu thập nội dung thông báo.
  - **Quản lý quyền:** Xây dựng giao diện hướng dẫn người dùng cấp quyền "Truy cập thông báo" (Notification Access) trong cài đặt hệ thống.
  - **Trình lọc ứng dụng:** Chỉ xử lý thông báo từ danh sách các ứng dụng tài chính được hỗ trợ (Vietcombank, Techcombank, MB, MoMo, v.v.).
- **Kỹ thuật triển khai:**
  - Sử dụng hoặc viết native module hỗ trợ `NotificationListenerService`.
  - Cấu hình Expo Config Plugin để thêm service vào `AndroidManifest.xml`.

## 🔍 2. Bộ máy Phân tích Dữ liệu (Parsing Engine)

- **Mục tiêu:** Trích xuất thông tin hữu ích từ chuỗi văn bản thô của thông báo.
- **Tính năng chi tiết:**
  - **Nhận diện Ngân hàng:** Xác định thông báo thuộc ngân hàng nào dựa trên Package Name.
  - **Trích xuất thông tin (Regex):**
    - **Số tiền:** Nhận diện các định dạng số (100.000đ, +50,000 VND, -2.5M...).
    - **Loại giao dịch:** Phân biệt biến động số dư tăng (+) hay giảm (-).
    - **Tài khoản/Thẻ:** Trích xuất 4 số cuối của thẻ hoặc tên tài khoản.
    - **Nội dung:** Lấy phần mô tả giao dịch (ví dụ: "Chuyen khoan", "Thanh toan hoa don").
- **Kỹ thuật triển khai:**
  - Xây dựng file cấu hình `bank_patterns.json` chứa các biểu thức chính quy (Regex) cho từng ngân hàng.
  - Logic xử lý hậu kỳ để chuẩn hóa dữ liệu về định dạng của Wally.

## ⚡ 3. Quy trình Phê duyệt Thông minh (Smart Approval Flow)

- **Mục tiêu:** Đảm bảo dữ liệu chính xác và nằm trong tầm kiểm soát của người dùng.
- **Tính năng chi tiết:**
  - **Thông báo nhắc nhở:** Khi phát hiện giao dịch mới, hiển thị một thông báo nội bộ hoặc banner trong ứng dụng.
  - **Giao diện Phê duyệt nhanh:** Một Bottom Sheet hiển thị thông tin đã trích xuất, cho phép người dùng:
    - Xác nhận lưu giao dịch.
    - Chỉnh sửa Hạng mục (Category) hoặc Ví (Wallet).
    - Bỏ qua nếu là giao dịch không mong muốn.
  - **Chống trùng lặp:** Kiểm tra thời gian và số tiền để tránh tạo lại các giao dịch đã nhập thủ công.
- **Kỹ thuật triển khai:**
  - Tích hợp với `useTransactionStore` để lưu trữ tạm thời các giao dịch chờ duyệt.
  - Sử dụng `expo-notifications` để gửi thông báo nhắc duyệt.

## 🛡️ 4. Bảo mật & Riêng tư (Privacy First)

- **Mục tiêu:** Đảm bảo thông tin tài chính nhạy cảm của người dùng được an toàn.
- **Tính năng chi tiết:**
  - **Xử lý Offline:** Toàn bộ quá trình phân tích (Parsing) diễn ra trực tiếp trên máy khách, không gửi nội dung thông báo thô lên server.
  - **Lọc mã OTP:** Tuyệt đối không lưu trữ hoặc xử lý các thông báo chứa mã xác thực (OTP).
  - **Danh sách loại trừ:** Cho phép người dùng chọn không theo dõi một số ứng dụng cụ thể.

## 📅 Kế hoạch chi tiết theo tuần

- **Tuần 1:** Nghiên cứu và thiết lập `NotificationListenerService`, cấu hình quyền Android.
- **Tuần 2:** Xây dựng Regex cho top 5 ngân hàng phổ biến (VCB, TCB, MB, TPB, MoMo).
- **Tuần 3:** Hoàn thiện UI phê duyệt giao dịch và tích hợp vào luồng lưu trữ hiện tại.
- **Tuần 4:** Kiểm thử thực tế với nhiều kịch bản thông báo và tối ưu hóa hiệu năng pin.

# Phase 4: Bảo mật & Localization (Security & i18n) - Tuần 4

Giai đoạn này tập trung vào việc tăng cường lớp bảo mật sinh trắc học và mở rộng phạm vi tiếp cận người dùng thông qua hệ thống đa ngôn ngữ.

## 🔓 1. Xác thực Sinh trắc học (Biometric Authentication)
- **Mục tiêu:** Cung cấp phương thức đăng nhập nhanh chóng và bảo mật bằng Vân tay hoặc Khuôn mặt (FaceID/TouchID).
- **Tính năng chi tiết:**
    - **Tích hợp phần cứng:** Sử dụng `expo-local-authentication` để kiểm tra và gọi popup xác thực của hệ thống.
    - **Cơ chế Fallback:** Tự động chuyển về nhập mã PIN nếu sinh trắc học thất bại hoặc người dùng từ chối.
    - **Cài đặt linh hoạt:** Cho phép người dùng bật/tắt tính năng trong phần Cài đặt Bảo mật.
- **Kỹ thuật triển khai:**
    - Cập nhật `useSecurityStore` để quản lý biến `isBiometricEnabled`.
    - Tích hợp logic gọi xác thực ngay tại màn hình `PinScreen`.

## 🌐 2. Đa ngôn ngữ (Internationalization - i18n)
- **Mục tiêu:** Chuyển đổi toàn bộ giao diện sang hệ thống quản lý ngôn ngữ tập trung, hỗ trợ Tiếng Việt và Tiếng Anh.
- **Tính năng chi tiết:**
    - **Quản lý tập trung:** Sử dụng `i18next` và `react-i18next` để quản lý các file ngôn ngữ JSON.
    - **Tự động nhận diện:** Phát hiện ngôn ngữ hệ thống của điện thoại để hiển thị mặc định (qua `expo-localization`).
    - **Chuyển đổi thời gian thực:** Người dùng có thể thay đổi ngôn ngữ trong app mà không cần khởi động lại.
- **Kỹ thuật triển khai:**
    - Cấu trúc thư mục `locales/` chứa các file `vi.json` và `en.json`.
    - Refactor toàn bộ text cứng trong các màn hình sang hàm `t('key')`.

## 🚀 3. Tối ưu hóa & Build Production
- **Mục tiêu:** Chuẩn bị ứng dụng cho việc phát hành chính thức với hiệu năng tốt nhất.
- **Tính năng chi tiết:**
    - **Giảm kích thước app:** Tối ưu hóa các tài sản (assets) và loại bỏ mã nguồn không sử dụng.
    - **Kiểm tra độ ổn định:** Chạy kiểm thử toàn bộ các luồng giao dịch và đồng bộ Cloud.
    - **Cấu hình Build:** Chuẩn bị các file cấu hình cho `eas build` để xuất file APK/AAB hoặc IPA.
- **Kỹ thuật triển khai:**
    - Chạy `assembleRelease` và kiểm tra log lỗi trên thiết bị thật.
    - Tối ưu hóa `metro.config.js` và `babel.config.js`.

## 📈 4. Phân tích nâng cao (Advanced Analytics)
- **Mục tiêu:** Cung cấp cho người dùng cái nhìn sâu sắc hơn về hành vi tài chính.
- **Tính năng chi tiết:**
    - **Dự báo chi tiêu:** Sử dụng dữ liệu lịch sử để dự báo số dư vào cuối tháng.
    - **So sánh định kỳ:** Biểu đồ so sánh chi tiêu giữa tháng hiện tại và tháng trước đó.
- **Kỹ thuật triển khai:**
    - Tích hợp thêm các biểu đồ phức tạp từ `react-native-chart-kit` hoặc `Victory Native`.

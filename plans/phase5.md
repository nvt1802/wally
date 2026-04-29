# Kế hoạch Triển khai Xác thực Sinh trắc học (Phase 5: Biometric Authentication)

Kế hoạch này nhằm mục tiêu bổ sung tính năng đăng nhập bằng Vân tay (Fingerprint) hoặc Khuôn mặt (FaceID) để tăng cường bảo mật và tính tiện dụng cho ứng dụng Wally.

## 1. Công nghệ & Thư viện
- **expo-local-authentication**: Thư viện tiêu chuẩn của Expo để làm việc với FaceID, Fingerprint (Android Biometric Prompt).
- **useSecurityStore**: Cập nhật store hiện tại để quản lý trạng thái bật/tắt sinh trắc học.

## 2. Các bước triển khai

### Bước 1: Chuẩn bị môi trường
1. Cài đặt thư viện: `npx expo install expo-local-authentication`.
2. Cấu hình quyền truy cập (Permissions) trong `app.json` cho cả iOS và Android (nếu cần thiết cho bản build native).

### Bước 2: Cập nhật Logic Bảo mật (Security Store)
1. Thêm biến `isBiometricEnabled` vào `useSecurityStore`.
2. Tạo hàm `toggleBiometric(value: boolean)` để lưu cấu hình.
3. Tạo hàm `checkBiometricSupport()` để kiểm tra thiết bị có hỗ trợ phần cứng sinh trắc học hay không.

### Bước 3: Cập nhật giao diện Cài đặt (Settings Screen)
1. Thêm một `SettingsListItem` mới trong phần "Bảo mật": **"Sử dụng sinh trắc học"**.
2. Khi người dùng bật tính năng này:
   - Kiểm tra hỗ trợ phần cứng.
   - Yêu cầu xác thực sinh trắc học một lần để xác nhận.
   - Nếu thành công, mới chính thức lưu trạng thái `isBiometricEnabled = true`.

### Bước 4: Tích hợp vào màn hình Khóa (PinScreen / _layout)
1. Trong `app/_layout.tsx`, nếu `isPinEnabled` và `isBiometricEnabled` đều bật:
   - Tự động gọi popup xác thực sinh trắc học ngay khi app mở ra.
2. Cập nhật `PinScreen.tsx`:
   - Thêm một nút biểu tượng Vân tay/FaceID bên cạnh các nút số.
   - Cho phép người dùng nhấn vào nút này để gọi lại popup xác thực nếu họ lỡ hủy trước đó.
3. Xử lý logic:
   - Nếu xác thực thành công: Đặt `isUnlocked = true`.
   - Nếu thất bại hoặc người dùng chọn nhập PIN: Cho phép nhập mã PIN như bình thường (Fallback).

## 3. Các trường hợp cần lưu ý (Edge Cases)
- **Thiết bị không hỗ trợ**: Ẩn hoặc disable tùy chọn trong cài đặt.
- **Người dùng chưa đăng ký vân tay trên máy**: Hiển thị thông báo hướng dẫn người dùng vào cài đặt hệ thống.
- **Thay đổi bảo mật hệ thống**: Nếu người dùng xóa hết vân tay trên máy, ứng dụng cần nhận biết và yêu cầu nhập PIN.

## 4. Kiểm tra (Verification)
- Kiểm tra trên giả lập (Simulator/Emulator) hỗ trợ TouchID/FaceID/Fingerprint.
- Kiểm tra trên thiết bị thật để đảm bảo tốc độ phản hồi và độ mượt của popup.
- Kiểm tra logic "Fallback": Đảm bảo mã PIN luôn là phương thức dự phòng an toàn nhất.

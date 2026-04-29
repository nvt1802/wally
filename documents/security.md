# 🔐 Bảo mật & Quyền riêng tư

Bảo mật là ưu tiên hàng đầu của Wally để bảo vệ thông tin tài chính cá nhân của người dùng.

## 1. Mã PIN (PIN Code)
- **Cơ chế:** Khi tính năng mã PIN được bật, ứng dụng sẽ yêu cầu xác thực ngay khi khởi động hoặc khi người dùng quay lại từ nền (background).
- **Giao diện:** `components/security/PinScreen.tsx` - Một lớp phủ (overlay) tuyệt đối với `zIndex` cao nhất để ngăn chặn mọi tương tác với UI bên dưới khi chưa mở khóa.
- **Lưu trữ:** Mã PIN được mã hóa và lưu trữ an toàn trong `AsyncStorage` hoặc `SecureStore`.
- **Quên mã PIN:** Hiện tại ứng dụng yêu cầu cài đặt lại nếu quên mã PIN để đảm bảo tính bảo mật tuyệt đối, trừ khi sinh trắc học đã được bật.

## 2. Xác thực Sinh trắc học (Biometric Authentication)
- **Tính năng:** Hỗ trợ FaceID (iOS) và Vân tay (Android/iOS) để mở khóa nhanh chóng.
- **Yêu cầu:** Người dùng phải thiết lập mã PIN trước khi có thể bật xác thực sinh trắc học.
- **Thư viện sử dụng:** `expo-local-authentication`.
- **Cơ chế:** Khi được bật, ứng dụng sẽ ưu tiên gọi hộp thoại sinh trắc học hệ thống trước khi hiện bàn phím số PIN.

## 3. Quản lý trạng thái khóa
- **Security Store:** `store/useSecurityStore.ts` quản lý trạng thái `isUnlocked`.
- **Root Protection:** Trong `app/_layout.tsx`, hệ thống sẽ kiểm tra trạng thái khóa và hiển thị màn hình PIN nếu cần thiết trước khi cho phép truy cập vào các tab chính.

## 4. Quyền riêng tư dữ liệu
- Người dùng có quyền xóa toàn bộ dữ liệu local và Cloud thông qua phần "Quản lý dữ liệu" trong cài đặt.
- Các thông tin nhạy cảm như số dư tài khoản có thể được ẩn/hiện tùy theo cấu hình của người dùng.

---
[⬅️ Quay lại trang chủ](index.md)

# Kế hoạch Triển khai Đa ngôn ngữ (Phase 4: Internationalization - i18n)

Kế hoạch này nhằm mục tiêu chuyển đổi toàn bộ giao diện ứng dụng sang hệ thống quản lý ngôn ngữ tập trung, hỗ trợ tiếng Việt (mặc định) và tiếng Anh.

## 1. Công nghệ & Thư viện
- **i18next**: Thư viện lõi cho việc quản lý dịch thuật.
- **react-i18next**: Hook và component hỗ trợ React.
- **expo-localization**: Tự động phát hiện ngôn ngữ hệ thống của người dùng.
- **AsyncStorage**: Lưu trữ lựa chọn ngôn ngữ của người dùng.

## 2. Cấu trúc Thư mục
```text
locales/
├── vi/
│   ├── common.json      (Các từ dùng chung: Lưu, Hủy, Xóa...)
│   ├── dashboard.json   (Giao diện màn hình chính)
│   ├── settings.json    (Giao diện cài đặt)
│   └── transactions.json (Quản lý giao dịch)
└── en/
    ├── common.json
    ├── dashboard.json
    ├── settings.json
    └── transactions.json
```

## 3. Các bước triển khai

### Bước 1: Khởi tạo hệ thống
1. Cài đặt các package cần thiết: `i18next react-i18next expo-localization @react-native-async-storage/async-storage`.
2. Tạo file cấu hình `lib/i18n.ts` để khởi tạo `i18next`.
3. Import i18n vào `app/_layout.tsx` để kích hoạt toàn ứng dụng.

### Bước 2: Cập nhật Store & Settings
1. Cập nhật `useSettingsStore` để lưu trữ biến `language` (vi/en).
2. Thêm một mục "Ngôn ngữ" trong màn hình Cài đặt (`settings.tsx`) cho phép người dùng chuyển đổi thủ công.

### Bước 3: Chuyển đổi nội dung (Migration)
Thực hiện chuyển đổi text cứng sang hàm `t('key')` theo thứ tự ưu tiên:
1. **Common Components**: Dialog, Button, Toast.
2. **Settings Screen**: Vì đây là nơi điều khiển ngôn ngữ.
3. **Dashboard (Index)**: Màn hình chính.
4. **Transactions & Categories**: Các màn hình chức năng.
5. **Goals**: Màn hình mục tiêu.

### Bước 4: Xử lý định dạng (Localization)
1. Cập nhật logic hiển thị Tiền tệ (VND/USD) dựa trên ngôn ngữ.
2. Cập nhật định dạng Ngày tháng (date-fns locales) tương ứng với ngôn ngữ đã chọn.

## 4. Kiểm tra (Verification)
- Kiểm tra tính năng tự động phát hiện ngôn ngữ khi mở app lần đầu.
- Kiểm tra việc chuyển đổi ngôn ngữ thời gian thực (không cần reload app).
- Kiểm tra tính nhất quán của UI khi độ dài chuỗi ký tự thay đổi (tiếng Anh thường ngắn hơn tiếng Việt).

## 5. Mở rộng tương lai
- Hỗ trợ thêm các ngôn ngữ khác nếu cần.
- Quản lý các file JSON qua các công cụ trực tuyến (Lokalise, Transifex) nếu quy mô team lớn hơn.

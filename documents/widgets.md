# Home Screen Widgets (Android)

Hệ thống Widget của Wally giúp người dùng theo dõi tình hình tài chính và thực hiện các thao tác nhanh ngay từ màn hình chính của điện thoại Android mà không cần mở ứng dụng.

## 1. Các loại Widget hỗ trợ

### Balance Widget (Theo dõi số dư)
- **Tính năng**: Hiển thị Tổng số dư, Thu nhập và Chi tiêu trong tháng hiện tại.
- **Tự động cập nhật**: Dữ liệu được đồng bộ ngay lập tức khi bạn thêm giao dịch trong ứng dụng.
- **Thiết kế**: Theo phong cách Glassmorphism đồng nhất với giao diện ứng dụng.

### Quick Action Widget (Thao tác nhanh)
- **Tính năng**: Cung cấp các nút lối tắt để mở nhanh màn hình thêm Thu nhập hoặc Chi tiêu.
- **Tiện ích**: Giúp tiết kiệm thời gian khi cần ghi chép giao dịch ngay lập tức.

## 2. Cách cài đặt Widget
1. Nhấn giữ vào một vùng trống trên màn hình chính Android.
2. Chọn **Widgets**.
3. Tìm đến ứng dụng **Wally**.
4. Nhấn giữ và kéo Widget mong muốn ra màn hình chính.

## 3. Cơ chế hoạt động kỹ thuật
- **Library**: Sử dụng `react-native-android-widget` để xây dựng UI native bằng React.
- **Đồng bộ dữ liệu**: 
  - Sử dụng `AsyncStorage` làm cầu nối dữ liệu giữa app và widget.
  - Mỗi khi Dashboard của app thay đổi, hàm `syncWidgetData` sẽ được gọi để cập nhật dữ liệu widget.
- **Background Tasks**: Đăng ký `widgetTaskHandler` trong `index.js` để xử lý các sự kiện cập nhật widget từ hệ thống Android.

## 4. Lưu ý
- Hiện tại tính năng Widget mới chỉ hỗ trợ nền tảng **Android**.
- Để Widget hoạt động ổn định, hãy đảm bảo ứng dụng không bị hệ thống Android tối ưu hóa pin quá mức.

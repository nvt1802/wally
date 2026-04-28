# Phase 3: Công Nghệ Cao & Kết Nối (Advanced & Shared) - Tuần 3

## 🧾 1. Quét hóa đơn OCR (Bill Scanning)
- **Mục tiêu:** Tạo giao dịch siêu tốc bằng cách chụp ảnh hóa đơn giấy.
- **Tính năng chi tiết:**
    - **Quét trực tiếp:** Sử dụng Camera để nhận diện hóa đơn.
    - **Trích xuất thông tin:** Tự động lấy Số tiền, Ngày tháng và Ghi chú từ ảnh chụp.
    - **Lưu trữ ảnh:** Đính kèm ảnh hóa đơn vào giao dịch để đối soát sau này.
- **Kỹ thuật triển khai:**
    - Tích hợp `expo-camera`.
    - Sử dụng API nhận diện văn bản (như Google Vision hoặc Firebase ML Kit).

## 🤝 2. Ví chung (Shared Wallets)
- **Mục tiêu:** Cho phép nhiều người (gia đình, cặp đôi) cùng quản lý một quỹ tài chính chung.
- **Tính năng chi tiết:**
    - **Mời thành viên:** Chia sẻ quyền truy cập tài khoản qua Email hoặc Mã QR.
    - **Đồng bộ thời gian thực:** Thông báo ngay lập tức cho các thành viên khi có giao dịch mới trong ví chung.
    - **Báo cáo nhóm:** Xem ai là người chi tiêu nhiều nhất trong quỹ chung.
- **Kỹ thuật triển khai:**
    - Cấu hình Firebase Firestore Security Rules cho phép đa người dùng truy cập cùng document.
    - Cập nhật UI để hiển thị avatar người tạo giao dịch.

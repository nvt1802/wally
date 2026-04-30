# ☁️ Đồng bộ & Đám mây (Cloud Sync)

Wally sử dụng hệ sinh thái Firebase để đảm bảo dữ liệu của người dùng luôn được an toàn và đồng bộ trên mọi thiết bị.

## 1. Xác thực người dùng (Authentication)
- **Phương thức:** Google Sign-In.
- **Tính năng Silent Sign-In:** Ứng dụng tự động đăng nhập lại bằng tài khoản Google đã lưu trên thiết bị mỗi khi khởi động, giúp người dùng không phải thao tác lại nhiều lần.
- **Persistence:** Phiên đăng nhập được lưu trữ bằng `AsyncStorage` để duy trì trạng thái kể cả khi không có mạng.

## 2. Đồng bộ hóa dữ liệu (Sync Service)
- **Cơ chế:** Hybrid (Kết hợp SQLite và Firestore).
- **Quy trình:**
    1. **Local First:** Mọi thao tác ghi chép được thực hiện tức thì trên SQLite để đảm bảo tốc độ và khả năng hoạt động offline.
    2. **Push Changes:** Khi có mạng, các bản ghi chưa được đồng bộ (`synced_at IS NULL`) sẽ được đẩy lên Firebase Firestore.
    3. **Pull Changes:** Ứng dụng kiểm tra và tải về các thay đổi mới từ Cloud dựa trên `last_sync_time`.
- **Dịch vụ:** `services/SyncService.ts`.

## 3. Cấu trúc Cloud Data
- Dữ liệu được tổ chức theo cấu trúc: `users/{uid}/{collection}/{document_id}`.
- Các collection bao gồm: `transactions`, `accounts`, `categories`, `budgets`, `invitations`, `shared_wallets`.

## 4. Ví dùng chung (Shared Wallets)
- **Cơ chế:** Cho phép chia sẻ quyền truy cập vào một quỹ tài chính chung giữa nhiều người dùng.
- **Lời mời (Invitations):** Người dùng có thể mời người khác qua Email. Lời mời được lưu trữ trong Firestore và hiển thị trong mục "Ví chung" của người nhận.
- **Đồng bộ thời gian thực:** Khi một thành viên tạo giao dịch trong ví chung, dữ liệu sẽ được cập nhật ngay lập tức cho tất cả các thành viên khác thông qua listeners của Firestore.
- **Service:** `services/WalletService.ts` và `store/useWalletStore.ts`.

## 5. Đồng bộ nhanh & Trạng thái (Quick Sync UI)
- **Vị trí:** Trang **Hồ sơ cá nhân** và mục **Quick Actions** trong Cài đặt.
- **Tính năng:**
    - Nút đồng bộ thủ công với hiệu ứng xoay (Animation) khi đang hoạt động.
    - Hiển thị thời gian đồng bộ lần cuối (Last Sync) chính xác theo ngôn ngữ người dùng.
    - Tích hợp trạng thái kết nối Cloud ngay trên Profile Identity Card.

---
[⬅️ Quay lại trang chủ](index.md)

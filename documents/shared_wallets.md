# 👥 Ví dùng chung (Shared Wallets)

Tính năng Ví dùng chung cho phép người dùng cộng tác tài chính với bạn bè, người thân hoặc đồng nghiệp bằng cách chia sẻ quyền truy cập vào các giao dịch của một tài khoản cụ thể.

## 🚀 Chức năng chính

### 1. Mời thành viên (Invite)
- Người dùng gửi lời mời đến thành viên khác thông qua **Email**.
- Hệ thống tạo một bản ghi `invitation` trong Firestore với trạng thái `pending`.
- Thành viên nhận lời mời có thể **Chấp nhận** hoặc **Từ chối**.

### 2. Quản lý quyền truy cập
- **Chủ sở hữu (Owner)**:
    - Có toàn quyền quản lý thành viên.
    - Có thể gỡ bỏ thành viên bất cứ lúc nào thông qua tính năng **Xóa thành viên**.
- **Thành viên (Member)**:
    - Có thể xem, thêm và sửa các giao dịch trong ví được chia sẻ.
    - Có thể chủ động **Rời khỏi ví** khi không còn nhu cầu tham gia.

### 3. Phân biệt giao dịch
- Hệ thống sử dụng `walletId` (UID của chủ sở hữu) để phân loại giao dịch cá nhân và giao dịch dùng chung.
- Trong trang Lịch sử giao dịch, người dùng có thể bật/tắt bộ lọc **"Hiện giao dịch dùng chung"** để quản lý dòng tiền cá nhân chính xác hơn.

## ⚙️ Cơ chế kỹ thuật & Bảo mật

### Quy tắc bảo mật (Security Rules)
Hệ thống sử dụng Firestore Security Rules để đảm bảo chỉ những thành viên có trong danh sách `members` của chủ sở hữu mới có quyền `read/write` vào dữ liệu.

### Cơ chế Tự dọn dẹp (Auto-cleanup)
Để giải quyết vấn đề phân tán dữ liệu và giới hạn quyền hạn trong Firestore:
1. Khi chủ sở hữu xóa thành viên, họ chỉ xóa bản ghi trong danh sách `members` của mình (đây là nơi chặn quyền truy cập thực tế).
2. Phía thành viên bị xóa vẫn còn bản ghi liên kết cục bộ.
3. Trong quá trình đồng bộ (Sync), nếu hệ thống nhận lỗi `permission-denied`, nó sẽ tự động hiểu là người dùng đã bị mời ra khỏi ví và thực hiện **tự động xóa bản ghi liên kết** phía thành viên.

## 🎨 Giao diện (UI/UX)
- **Glassmorphism**: Sử dụng `GlassCard` và `BlurView` để tạo hiệu ứng chiều sâu cao cấp.
- **Custom Dialog**: Sử dụng component `Dialog` riêng của hệ thống thay cho Alert mặc định, mang lại trải nghiệm mượt mà và đồng bộ.
- **Haptic Feedback**: Phản hồi rung khi thực hiện các thao tác quan trọng như Xóa hoặc Chấp nhận lời mời.

## 📂 Cấu trúc dữ liệu (Firestore)
- `invitations/{id}`: Lưu thông tin lời mời (fromEmail, toEmail, status).
- `users/{uid}/members/{memberUid}`: Danh sách những người đang dùng ví của bạn.
- `users/{uid}/accessible_wallets/{ownerUid}`: Danh sách các ví mà bạn được quyền tham gia.

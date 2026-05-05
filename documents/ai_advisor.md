# Wally AI Advisor - Tài liệu Tính năng

## 1. Giới thiệu
Wally AI Advisor là trợ lý tài chính cá nhân được tích hợp sâu vào ứng dụng, sử dụng sức mạnh của các mô hình ngôn ngữ lớn (LLM) như Google Gemini để giúp người dùng phân tích, dự báo và tối ưu hóa tài chính cá nhân.

## 2. Các Tính năng Chính

### 2.1. Phân tích Dữ liệu Phân loại (Categorized Analysis)
Hệ thống không chỉ gửi dữ liệu thô cho AI. Trước khi xử lý, dữ liệu giao dịch được phân thành 3 nhóm riêng biệt:
- **Thu nhập (Income):** Các khoản tiền đi vào.
- **Chi tiêu (Expense):** Các khoản thực sự tiêu tốn tiền.
- **Chuyển khoản (Transfer):** Các giao dịch nội bộ (tiết kiệm, chuyển ví) được tách riêng để không làm sai lệch con số chi tiêu thực.

### 2.2. Lịch sử Chat đa phiên (Multi-session History)
Người dùng có thể quản lý nhiều cuộc hội thoại khác nhau:
- **Tự động lưu:** Mọi tin nhắn đều được lưu cục bộ qua `AsyncStorage`.
- **Tiêu đề thông minh:** Tiêu đề phiên chat được tạo dựa trên nội dung câu hỏi đầu tiên.
- **Quản lý phiên:** Cho phép tạo mới, xem lại hoặc xóa các phiên chat cũ.

### 2.3. Trải nghiệm Hội thoại Cao cấp
- **Hỗ trợ Markdown:** Phản hồi của AI được hiển thị chuyên nghiệp với tiêu đề, danh sách, in đậm... giúp người dùng dễ dàng nắm bắt thông tin.
- **Ghi nhớ ngữ cảnh:** AI ghi nhớ các tin nhắn trước đó trong cùng một phiên để trả lời mạch lạc và tự nhiên.
- **Nhập liệu giọng nói:** Tích hợp Voice-to-Text cho phép đặt câu hỏi bằng giọng nói.

## 3. Quy tắc Tính toán của AI
Để đảm bảo tính chính xác tuyệt đối, AI được cung cấp các chỉ dẫn nghiêm ngặt:
1. **Tính tổng chi tiêu:** Chỉ sử dụng danh sách `EXPENSE`.
2. **Số dư tiết kiệm:** Đọc trực tiếp từ trạng thái các tài khoản thuộc loại `savings`.
3. **Trung thực:** AI không được phép bịa đặt số liệu nếu dữ liệu không tồn tại.

## 4. Bảo mật & Quyền riêng tư
- Lịch sử chat được lưu trữ **100% cục bộ** trên thiết bị của người dùng.
- Dữ liệu gửi lên AI được ẩn danh hóa và chỉ phục vụ mục đích phân tích theo yêu cầu.

---
*Cập nhật lần cuối: 05/05/2026*

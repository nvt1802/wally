# Phase 7: Tương tác Thông minh & Rảnh tay (Smart Interaction & Hands-free) - Tuần 7

Giai đoạn này ứng dụng các công nghệ hiện đại nhất về định vị và giọng nói để tối giản hóa việc nhập liệu, mang lại trải nghiệm "không chạm" cho người dùng.

## 📍 1. Nhắc nhở theo Vị trí (Location-Based Prompts)

- **Mục tiêu:** Nhắc người dùng nhập chi tiêu ngay khi họ vừa rời khỏi địa điểm mua sắm.
- **Tính năng chi tiết:**
  - **Geo-fencing:** Tự động phát hiện khi người dùng đi vào hoặc rời khỏi các khu vực mua sắm phổ biến (Siêu thị, Quán cafe, Trung tâm thương mại).
  - **Thông báo đẩy:** Gửi notification: "Bạn vừa ở [Tên địa điểm]? Ghi lại chi tiêu ngay để không quên nhé!".
- **Kỹ thuật triển khai:**
  - Sử dụng `expo-location` với tính năng chạy nền (Background Location).
  - Tích hợp Google Maps API hoặc OpenStreetMap để nhận diện loại địa điểm.

## 🎤 2. Nhập liệu Giọng nói (Voice Entry & AI Management) - ✅ ĐÃ HOÀN THÀNH
- **Mục tiêu:** Nhập giao dịch cực nhanh bằng giọng nói và linh hoạt trong việc lựa chọn trí tuệ nhân tạo.
- **Tính năng đã triển khai:**
  - **Voice to Text (Trong app):** Nhấn biểu tượng mic để nói giao dịch, AI tự động bóc tách: Số tiền, Loại (Thu/Chi), Danh mục và Ghi chú.
  - **Dynamic AI Model Selection:** Người dùng có thể tùy chọn giữa:
    - **Gemini 3 Flash & 2.5 Flash:** Độ chính xác cao, xử lý đa phương thức.
    - **Gemma 3 (4B, 12B, 27B):** Tốc độ cực nhanh, hạn mức sử dụng cao (lên tới 14,400 lần/ngày).
  - **SQLite Persistence:** Lựa chọn model được lưu trữ bền vững theo từng người dùng.
  - **Robust Logging:** Hệ thống log chi tiết giúp theo dõi quá trình gọi API và xử lý JSON từ AI.
- **Kỹ thuật triển khai:**
  - Tích hợp `expo-speech` và `AIService` (Gemini API).
  - Xử lý JSON linh hoạt (Clean JSON) để hỗ trợ cả các model không có JSON Mode như Gemma.

---
[⬅️ Quay lại lộ trình](index.md)

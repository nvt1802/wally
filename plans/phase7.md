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

## 🎤 2. Nhập liệu Giọng nói (Voice Entry & Shortcuts)
- **Mục tiêu:** Nhập giao dịch cực nhanh bằng khẩu lệnh mà không cần mở ứng dụng.
- **Tính năng chi tiết:**
    - **Siri/Google Assistant Shortcuts:** Thiết lập các lệnh nhanh như "Hey Siri, nạp 50k ăn trưa vào Wally".
    - **Voice to Text (Trong app):** Nhấn giữ biểu tượng mic trong app để nói: "Mua cafe 30 nghìn túi ví tiền mặt", AI tự động bóc tách số tiền và danh mục.
- **Kỹ thuật triển khai:**
    - Sử dụng `react-native-voice` hoặc `expo-speech` (nếu phù hợp).
    - Tích hợp App Shortcuts cho iOS và Android.

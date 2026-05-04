# 📘 Tài liệu dự án Wally

Wally là ứng dụng quản lý tài chính cá nhân cao cấp, được thiết kế với phong cách Glassmorphism hiện đại, tập trung vào trải nghiệm người dùng mượt mà và bảo mật dữ liệu tuyệt đối.

## 📌 Các module chức năng chính
Hệ thống được chia thành các module chính sau:

1. **[🏠 Giao dịch & Dashboard](transactions.md)**: Trung tâm điều hành, ghi chép thu chi (Phân loại thông minh bằng Gemini AI) và quản lý hóa đơn lặp lại (Giao dịch định kỳ).
2. **[💳 Tài khoản & Tài sản](accounts.md)**: Quản lý các loại tài khoản (Tiền mặt, Ngân hàng), theo dõi biến động giá vàng và tính toán lãi suất tiết kiệm.
3. **[📊 Báo cáo & Phân tích](reports.md)**: Phân tích biểu đồ chi tiêu theo hạng mục và xu hướng thời gian.
4. **[🎯 Mục tiêu tiết kiệm](goals.md)**: Thiết lập lộ trình tài chính và theo dõi tiến độ tích lũy.
5. **[☁️ Cloud Sync & Auth](sync_cloud.md)**: Cơ chế đăng nhập Google và đồng bộ hóa dữ liệu đa thiết bị qua Firebase.
6. **[🔐 Bảo mật](security.md)**: Hệ thống bảo vệ bằng mã PIN và Xác thực Sinh trắc học (FaceID/Fingerprint).
7. **[⚙️ Cài đặt & Tùy biến](settings.md)**: Quản lý danh mục, tùy chỉnh giao diện, hỗ trợ Đa ngôn ngữ (Việt/Anh) và thông báo nhắc nhở.
8. **[🏆 Thành tựu & Cấp độ](achievements.md)**: Hệ thống Gamification, tích lũy XP và mở khóa huy hiệu thử thách.
9. **[📱 Widget màn hình chính](widgets.md)**: Theo dõi số dư và thao tác nhanh từ Home Screen (Android).
10. **[👥 Ví dùng chung](shared_wallets.md)**: Cộng tác quản lý tài chính, mời thành viên và quản lý quyền truy cập tập trung.
11. **[🛒 Mua sắm & Quản lý nợ](shopping_debts.md)**: Lập danh sách mua sắm thông minh, chuyển đổi sang giao dịch thu chi và theo dõi nợ/cho vay.
12. **[🎨 Hệ thống Thiết kế](design_system.md)**: Ngôn ngữ thiết kế Modern Glassmorphism, bảng màu và các thành phần UI đặc trưng.
13. **[🤖 AI & Tương tác thông minh](../plans/phase7.md)**: Hệ thống nhập liệu giọng nói đa model (Gemma/Gemini) và nhắc nhở theo vị trí.

## 🛠 Kiến trúc công nghệ (Tech Stack)
- **Framework:** React Native với Expo SDK 52.
- **Ngôn ngữ:** TypeScript.
- **Quản lý trạng thái (State):** Zustand (Linh hoạt và hiệu năng cao).
- **Cơ sở dữ liệu:** 
    - **Local:** SQLite (Expo SQLite) để hoạt động Offline.
    - **Cloud:** Firebase Firestore để đồng bộ hóa.
- **Giao diện (UI/UX):** 
    - **NativeWind:** Tailwind CSS cho React Native.
    - **Lucide Icons:** Hệ thống icon hiện đại.
    - **Reanimated:** Xử lý các hiệu ứng chuyển động mượt mà.
- **AI Integration:** Google Gemini AI & Gemma 3 (Trích xuất hóa đơn, Nhập liệu giọng nói & Phân loại giao dịch).
- **Đa ngôn ngữ:** i18next & react-i18next.

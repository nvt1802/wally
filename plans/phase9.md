# Phase 9: Trợ lý Tài chính AI & Phân tích Chuyên sâu (AI Financial Advisor & Deep Insights)

Giai đoạn này đưa Wally lên một tầm cao mới, không chỉ là công cụ nhập liệu mà trở thành một chuyên gia tư vấn tài chính thực thụ nhờ vào sức mạnh của Trí tuệ nhân tạo (Gemini/Gemma).

## 💬 1. Giao diện "Hỏi Wally" (AI Chatbot Interface)

- **Mục tiêu:** Cho phép người dùng tương tác với dữ liệu tài chính của mình thông qua ngôn ngữ tự nhiên.
- **Tính năng chi tiết:**
  - **Truy vấn dữ liệu:** Người dùng có thể hỏi các câu như: "Tháng này mình tiêu bao nhiêu cho trà sữa?", "Tuần trước ví Tiền mặt còn bao nhiêu?", "Liệt kê các khoản chi trên 500k trong tháng này".
  - **Tư vấn tài chính:** "Làm sao để tiết kiệm thêm 2 triệu mỗi tháng?", "Với thu nhập hiện tại, mình nên phân bổ ngân sách thế nào?".
  - **Phân tích so sánh:** "Chi tiêu tháng này tăng hay giảm so với tháng trước?".
- **Kỹ thuật triển khai:**
  - Xây dựng luồng RAG (Retrieval-Augmented Generation) đơn giản: Trích xuất dữ liệu tổng quát từ Store và gửi kèm vào Prompt cho AI.
  - Tích hợp giao diện Chat trực quan trong một Tab mới hoặc truy cập từ Dashboard.

## 🔮 2. Phân tích Dự báo & Cảnh báo Sớm (Predictive Analytics)

- **Mục tiêu:** Giúp người dùng chủ động hơn với tình hình tài chính trong tương lai.
- **Tính năng chi tiết:**
  - **Dự báo số dư cuối tháng:** AI dựa trên tốc độ chi tiêu hiện tại để dự đoán số tiền còn lại vào ngày cuối tháng.
  - **Cảnh báo "Cháy túi":** Gửi thông báo nếu AI phát hiện người dùng đang chi tiêu vượt mức trung bình và có nguy cơ hết tiền trước kỳ lương.
  - **Phát hiện bất thường (Anomaly Detection):** Cảnh báo khi có một khoản chi đột biến so với thói quen hàng ngày (Vd: "Hôm nay bạn chi tiêu gấp 3 lần bình thường, có chuyện gì vậy?").
- **Kỹ thuật triển khai:**
  - Chạy các task phân tích định kỳ hoặc khi có giao dịch mới bằng AI.
  - Sử dụng `expo-notifications` để gửi các "Insight" chủ động.

## 📉 3. Chiến lược Tối ưu Ngân sách (Smart Budgeting Strategy)

- **Mục tiêu:** Tự động hóa việc lập kế hoạch tài chính.
- **Tính năng chi tiết:**
  - **Đề xuất ngân sách tự động:** AI phân tích lịch sử 3 tháng để gợi ý hạn mức chi tiêu cho từng hạng mục (Ăn uống, Di chuyển, Shopping...).
  - **Chiến lược trả nợ:** Kết hợp với dữ liệu từ Phase 8 để gợi ý thứ tự ưu tiên trả các khoản nợ dựa trên lãi suất hoặc số dư hiện có.
- **Kỹ thuật triển khai:**
  - Nâng cấp `AIService` để xử lý các logic phân tích đa chiều.
  - UI hiển thị các "Thẻ gợi ý" (Suggestion Cards) trên Dashboard.

## 🛡️ 4. Bảo mật & Hiệu suất AI (AI Governance)

- **Mục tiêu:** Đảm bảo tính riêng tư và tiết kiệm tài nguyên.
- **Tính năng chi tiết:**
  - **Anonymized Data:** Chỉ gửi các con số và tên hạng mục cho AI, không gửi các ghi chú nhạy cảm hoặc thông tin định danh cá nhân (PII).
  - **Local Processing (Gemma):** Ưu tiên sử dụng các model Gemma nhỏ trên thiết bị để xử lý các truy vấn đơn giản, giúp giảm chi phí API và tăng tính bảo mật.
  - **Context Management:** Tối ưu hóa Token bằng cách tóm tắt (summarize) lịch sử giao dịch cũ trước khi gửi cho AI.

## 📅 Kế hoạch triển khai (4 Tuần)

- **Tuần 1:** Xây dựng UI Chat và logic truy vấn dữ liệu cơ bản từ Store cho AI.
- **Tuần 2:** Triển khai tính năng dự báo số dư và phân tích xu hướng hàng tuần.
- **Tuần 3:** Tích hợp hệ thống đề xuất ngân sách và cảnh báo bất thường.
- **Tuần 4:** Tối ưu hóa Prompt, xử lý lỗi và kiểm thử hiệu năng với tập dữ liệu lớn.

- Triển khai xong thì đưa thông tin những tính năng này vào trang thông tin ứng dụng và update lại folder documents.

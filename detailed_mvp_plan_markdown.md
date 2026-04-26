# 📱 Kế Hoạch Chi Tiết MVP - App Quản Lý Chi Tiêu

## 1. Mục tiêu app

### 1.1. Mục tiêu chính

Tạo một ứng dụng quản lý chi tiêu cá nhân giúp người dùng dễ dàng ghi lại, theo dõi và phân tích tình hình tài chính hằng ngày.

Ứng dụng tập trung vào việc giúp người dùng trả lời các câu hỏi:

- Hôm nay mình đã chi bao nhiêu?
- Tháng này mình còn lại bao nhiêu tiền?
- Mình đang chi nhiều nhất cho danh mục nào?
- Mình có đang vượt ngân sách không?
- Thu nhập và chi tiêu thay đổi thế nào theo thời gian?

---

### 1.2. Giá trị mang lại cho người dùng

Người dùng có thể:

- Ghi lại thu nhập và chi tiêu hằng ngày
- Phân loại giao dịch theo danh mục
- Xem tổng quan số dư và chi tiêu theo tháng
- Theo dõi ngân sách cá nhân
- Xem biểu đồ chi tiêu để hiểu thói quen tài chính

---

### 1.3. Đối tượng người dùng

Ứng dụng phù hợp với:

- Sinh viên muốn kiểm soát chi tiêu cá nhân
- Nhân viên văn phòng muốn theo dõi tiền lương và chi phí hằng tháng
- Người dùng muốn tạo thói quen ghi chép tài chính
- Người dùng muốn một app đơn giản, dễ dùng, không quá phức tạp như app kế toán

---

## 2. Tính năng MVP

MVP tập trung vào các chức năng cốt lõi để người dùng có thể bắt đầu quản lý chi tiêu ngay lập tức.

---

## 2.1. Đăng nhập / Lưu dữ liệu local

### Mục tiêu

Ở MVP, ưu tiên trải nghiệm nhanh và đơn giản. Người dùng có thể sử dụng app ngay mà không bắt buộc đăng nhập.

### Hướng triển khai MVP

- Lưu dữ liệu trực tiếp trên thiết bị
- Không cần tài khoản ở bản đầu tiên
- Dữ liệu vẫn được giữ lại khi đóng/mở app
- Có thể reset dữ liệu trong phần cài đặt

### Hướng mở rộng sau MVP

Ở các phase sau có thể bổ sung:

- Đăng nhập bằng Google
- Đăng nhập bằng Apple
- Đồng bộ cloud
- Backup và restore dữ liệu
- Sử dụng nhiều thiết bị

### Yêu cầu chức năng

- App hoạt động offline
- Dữ liệu giao dịch được lưu local
- Dữ liệu danh mục được lưu local
- Dữ liệu ngân sách được lưu local

---

## 2.2. Dashboard

### Mục tiêu

Dashboard là màn hình tổng quan giúp người dùng nắm nhanh tình hình tài chính trong tháng hiện tại.

### Thông tin cần hiển thị

Dashboard cần có các chỉ số chính:

- Tổng thu nhập trong tháng
- Tổng chi tiêu trong tháng
- Số dư còn lại
- Top danh mục chi nhiều nhất
- Giao dịch gần đây

### Công thức tính toán

```ts
monthlyBalance = monthlyIncome - monthlyExpense;
```

```ts
categoryTotal = sum(transactions where categoryId === selectedCategoryId);
```

### UI gợi ý

Dashboard có thể gồm các section:

```txt
Home Dashboard
├── Balance Summary Card
├── Income / Expense Overview
├── Top Spending Categories
└── Recent Transactions
```

### Components đề xuất

- `BalanceCard`
- `MonthlySummaryCard`
- `TopCategoryList`
- `RecentTransactionList`

### Acceptance criteria

- Người dùng thấy được tổng thu nhập tháng hiện tại
- Người dùng thấy được tổng chi tiêu tháng hiện tại
- Người dùng thấy được số dư tháng hiện tại
- Người dùng thấy được danh mục chi nhiều nhất
- Dashboard tự cập nhật sau khi thêm/sửa/xóa giao dịch

---

## 2.3. Thêm giao dịch

### Mục tiêu

Cho phép người dùng ghi lại giao dịch thu nhập hoặc chi tiêu một cách nhanh chóng.

### Trường dữ liệu

Form thêm giao dịch gồm:

- Loại giao dịch: Thu nhập / Chi tiêu
- Số tiền
- Danh mục
- Ngày giao dịch
- Ghi chú

### Data model

```ts
type Transaction = {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  categoryId: string;
  date: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
};
```

### Validation

```ts
const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive(),
  categoryId: z.string().min(1),
  date: z.string().min(1),
  note: z.string().optional(),
});
```

### UX yêu cầu

- Số tiền dùng numeric keyboard
- Format tiền theo VND
- Chọn ngày bằng date picker
- Chọn danh mục bằng danh sách hoặc chip
- Sau khi lưu thành công, quay về danh sách hoặc reset form
- Hiển thị lỗi nếu thiếu thông tin bắt buộc

### Acceptance criteria

- Người dùng thêm được giao dịch thu nhập
- Người dùng thêm được giao dịch chi tiêu
- Không cho lưu nếu số tiền <= 0
- Không cho lưu nếu chưa chọn danh mục
- Giao dịch mới hiển thị trong lịch sử và dashboard

---

## 2.4. Danh mục

### Mục tiêu

Danh mục giúp người dùng phân loại giao dịch để dễ theo dõi và thống kê.

### Danh mục mặc định

#### Chi tiêu

- Ăn uống
- Di chuyển
- Mua sắm
- Nhà cửa
- Giải trí
- Khác

#### Thu nhập

- Lương
- Thưởng
- Đầu tư
- Quà tặng
- Khác

### Data model

```ts
type Category = {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon?: string;
  color?: string;
  isDefault: boolean;
  createdAt: string;
};
```

### Hướng triển khai MVP

- Seed danh mục mặc định khi app chạy lần đầu
- Cho phép chọn danh mục khi thêm giao dịch
- MVP có thể chưa cần tạo/sửa/xóa danh mục tùy chỉnh

### Hướng mở rộng

Sau MVP có thể bổ sung:

- Tạo danh mục mới
- Đổi icon
- Đổi màu
- Ẩn danh mục không dùng
- Gộp danh mục

### Acceptance criteria

- App có sẵn danh mục thu nhập và chi tiêu
- Giao dịch thu nhập chỉ hiển thị danh mục thu nhập
- Giao dịch chi tiêu chỉ hiển thị danh mục chi tiêu
- Thống kê có thể group giao dịch theo danh mục

---

## 2.5. Lịch sử giao dịch

### Mục tiêu

Cho phép người dùng xem lại toàn bộ giao dịch đã nhập.

### Chức năng chính

- Hiển thị danh sách giao dịch theo ngày
- Filter theo tháng
- Filter theo loại giao dịch
- Filter theo danh mục
- Sửa giao dịch
- Xóa giao dịch

### UI gợi ý

```txt
Transaction History
├── Month Picker
├── Filter Chips
│   ├── Tất cả
│   ├── Thu nhập
│   └── Chi tiêu
├── Category Filter
└── Transaction List grouped by date
```

### Item giao dịch hiển thị

Mỗi giao dịch nên hiển thị:

- Icon danh mục
- Tên danh mục
- Ghi chú
- Ngày giao dịch
- Số tiền
- Loại giao dịch

### Data query gợi ý

```sql
SELECT * FROM transactions
WHERE date BETWEEN :startDate AND :endDate
ORDER BY date DESC, created_at DESC;
```

### Acceptance criteria

- Người dùng xem được danh sách giao dịch
- Giao dịch được sắp xếp mới nhất trước
- Có thể lọc theo tháng
- Có thể lọc theo loại thu nhập/chi tiêu
- Có thể lọc theo danh mục
- Có thể sửa giao dịch
- Có thể xóa giao dịch
- Dashboard cập nhật sau khi sửa/xóa

---

## 2.6. Ngân sách

### Mục tiêu

Giúp người dùng đặt giới hạn chi tiêu theo tháng và nhận cảnh báo khi gần vượt mức.

### Chức năng MVP

- Đặt ngân sách tổng theo tháng
- Hiển thị số tiền đã chi
- Hiển thị số tiền còn lại
- Cảnh báo khi chi tiêu gần vượt mức
- Cảnh báo khi đã vượt ngân sách

### Data model

```ts
type Budget = {
  id: string;
  month: string;
  amount: number;
  createdAt: string;
  updatedAt: string;
};
```

### Logic cảnh báo

```ts
const usage = spentAmount / budgetAmount;

if (usage >= 1) {
  status = 'over_budget';
} else if (usage >= 0.8) {
  status = 'warning';
} else {
  status = 'safe';
}
```

### Trạng thái ngân sách

| Trạng thái | Điều kiện | Ý nghĩa |
|---|---:|---|
| Safe | Dưới 80% | Chi tiêu vẫn an toàn |
| Warning | Từ 80% đến dưới 100% | Gần vượt ngân sách |
| Over Budget | Từ 100% trở lên | Đã vượt ngân sách |

### UI gợi ý

- Budget card trên Dashboard
- Progress bar thể hiện tỷ lệ đã dùng
- Badge trạng thái
- Màn hình thiết lập ngân sách tháng

### Acceptance criteria

- Người dùng đặt được ngân sách tháng
- App tính đúng số tiền đã chi trong tháng
- App tính đúng số tiền còn lại
- App cảnh báo khi đạt 80%
- App cảnh báo khi vượt 100%

---

## 2.7. Thống kê

### Mục tiêu

Giúp người dùng hiểu rõ chi tiêu của mình thông qua biểu đồ.

### Biểu đồ MVP

#### Biểu đồ tròn theo danh mục

Hiển thị tỷ trọng chi tiêu theo từng danh mục.

Ví dụ:

```txt
Ăn uống: 35%
Di chuyển: 20%
Mua sắm: 25%
Khác: 20%
```

#### Biểu đồ cột theo ngày/tháng

Hiển thị xu hướng chi tiêu theo thời gian.

Các chế độ có thể hỗ trợ:

- Theo ngày trong tháng
- Theo tháng trong năm

### Data model cho report

```ts
type CategoryReportItem = {
  categoryId: string;
  categoryName: string;
  totalAmount: number;
  percentage: number;
};
```

```ts
type TimeReportItem = {
  label: string;
  totalIncome: number;
  totalExpense: number;
};
```

### Acceptance criteria

- Người dùng xem được biểu đồ chi tiêu theo danh mục
- Người dùng xem được biểu đồ chi tiêu theo ngày/tháng
- Dữ liệu biểu đồ cập nhật khi thêm/sửa/xóa giao dịch
- Có thể đổi tháng để xem thống kê tháng khác

---

# 3. Tech Stack đề xuất

## 3.1. React Native + Expo

### Lý do chọn

- Setup nhanh
- Dễ chạy trên Android và iOS
- Có nhiều package hỗ trợ
- Phù hợp để phát triển MVP nhanh

### Lưu ý

Nếu sau này cần native module đọc notification Android, có thể cần dùng Expo Dev Client hoặc prebuild.

---

## 3.2. TypeScript

### Lý do chọn

- Giảm lỗi runtime
- Dễ maintain khi app lớn
- Hỗ trợ autocomplete tốt hơn
- Quản lý data model rõ ràng

---

## 3.3. React Navigation

### Mục đích

Dùng để quản lý điều hướng giữa các màn hình.

### Navigation đề xuất

```txt
RootStack
├── MainTabs
│   ├── Home
│   ├── Transactions
│   ├── AddTransaction
│   ├── Reports
│   └── Settings
└── Modals
    ├── EditTransaction
    └── BudgetSetup
```

---

## 3.4. Zustand hoặc Redux Toolkit

### Khuyến nghị MVP

Dùng **Zustand** vì:

- Nhẹ
- Ít boilerplate
- Dễ dùng với React Native
- Phù hợp app vừa và nhỏ

### Khi nào dùng Redux Toolkit?

Có thể cân nhắc Redux Toolkit nếu:

- App có logic state rất phức tạp
- Cần middleware mạnh
- Team đã quen Redux
- Có nhiều luồng async phức tạp

---

## 3.5. SQLite hoặc AsyncStorage

### Khuyến nghị

Dùng **SQLite** cho MVP nghiêm túc.

### SQLite phù hợp vì:

- Dữ liệu giao dịch có cấu trúc
- Cần query theo ngày/tháng/danh mục
- Dễ tính tổng thu nhập/chi tiêu
- Phù hợp khi dữ liệu lớn dần

### AsyncStorage chỉ phù hợp khi:

- Prototype rất nhanh
- Dữ liệu ít
- Không cần query phức tạp

---

## 3.6. React Hook Form + Zod

### Mục đích

Dùng để quản lý form và validation.

### Áp dụng cho

- Form thêm giao dịch
- Form sửa giao dịch
- Form tạo ngân sách
- Form tạo danh mục sau này

---

## 3.7. Chart Library

### Lựa chọn

Có thể dùng:

- Victory Native
- React Native Chart Kit
- Recharts nếu dùng web-compatible layer

### Khuyến nghị MVP

Dùng **React Native Chart Kit** nếu muốn nhanh.

Dùng **Victory Native** nếu muốn tùy biến nhiều hơn.

---

# 4. Cấu trúc màn hình MVP

```txt
App
├── HomeScreen
├── AddTransactionScreen
├── TransactionHistoryScreen
├── ReportScreen
├── BudgetScreen
└── SettingsScreen
```

---

# 5. Database Schema MVP

```sql
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  is_default INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
```

```sql
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  category_id TEXT NOT NULL,
  note TEXT,
  date TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

```sql
CREATE TABLE budgets (
  id TEXT PRIMARY KEY,
  month TEXT NOT NULL,
  amount REAL NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

```sql
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
```

---

# 6. Thứ tự triển khai đề xuất

## Sprint 1: Project foundation

- Khởi tạo Expo + TypeScript
- Setup folder structure
- Setup navigation
- Setup theme
- Setup SQLite
- Seed default categories

## Sprint 2: Transaction core

- Add transaction form
- Validate dữ liệu
- Save transaction local
- Transaction list
- Edit transaction
- Delete transaction

## Sprint 3: Dashboard

- Tính tổng thu nhập tháng
- Tính tổng chi tiêu tháng
- Tính số dư
- Hiển thị giao dịch gần đây
- Hiển thị top danh mục chi nhiều nhất

## Sprint 4: Budget

- Tạo ngân sách tháng
- Tính số tiền đã chi
- Tính số tiền còn lại
- Hiển thị cảnh báo 80% và 100%

## Sprint 5: Reports

- Pie chart theo danh mục
- Bar chart theo ngày/tháng
- Filter theo tháng
- Polish UI

---

# 7. MVP Deliverables

Sau MVP, app cần đạt được:

- Người dùng có thể ghi thu nhập và chi tiêu
- Người dùng có thể phân loại giao dịch
- Người dùng xem được lịch sử giao dịch
- Người dùng lọc giao dịch theo tháng, loại, danh mục
- Người dùng xem được dashboard tháng
- Người dùng đặt được ngân sách tháng
- Người dùng nhận cảnh báo khi gần vượt/vượt ngân sách
- Người dùng xem được biểu đồ chi tiêu cơ bản
- Dữ liệu được lưu local trên thiết bị

---

# 8. Future Improvements

Sau MVP có thể phát triển thêm:

- Login Google/Apple
- Cloud sync
- Android bank notification import
- Import sao kê ngân hàng
- Export CSV/Excel
- Multi-wallet
- Giao dịch định kỳ
- AI phân loại giao dịch
- OCR hóa đơn

---

# 9. Nguyên tắc sản phẩm

- App phải nhanh và dễ dùng
- Thêm giao dịch càng ít thao tác càng tốt
- Người dùng luôn kiểm soát dữ liệu của mình
- Dữ liệu tài chính cần được xử lý cẩn trọng
- MVP nên local-first trước khi thêm cloud

---

# 10. Kết luận

MVP nên tập trung vào trải nghiệm ghi chép chi tiêu thủ công, dashboard rõ ràng, ngân sách đơn giản và thống kê dễ hiểu.

Các tính năng phức tạp như đăng nhập, cloud sync, đọc notification ngân hàng hoặc AI nên được đưa vào phase sau khi core app đã ổn định.


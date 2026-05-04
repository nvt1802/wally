# Shopping & Debt Management (Phase 8)

Phase 8 introduces two powerful financial productivity tools to Wally: **Smart Shopping Lists** and **Debt Tracker**. These features are designed to help users manage their money before it leaves their wallet and track informal loans with friends and family.

## 1. Smart Shopping Lists

The Shopping List feature allows users to plan their purchases and automatically convert them into recorded transactions once completed.

### Key Capabilities:
- **Multiple Lists**: Create separate lists for different purposes (e.g., "Weekly Grocery," "Electronics," "Party Supplies").
- **Itemized Tracking**: Add items with estimated prices and quantities.
- **Real-time Progress**: Toggle items as "Bought" to see live progress and estimated total cost.
- **Auto-Transaction**: When a list is marked as "Completed," Wally prompts you to select a payment account and category, then automatically generates a transaction for the total amount spent on "bought" items.
- **Visual Feedback**: Interactive checkboxes and progress bars using the premium Glassmorphism design.

### Technical Implementation:
- **Store**: `useShoppingStore.ts`
- **Tables**: `shopping_lists`, `shopping_items`
- **UI**: `app/shopping-list.tsx`

---

## 2. Debt & Loan Management

The Debt Tracker helps users manage money they owe (Debts) and money owed to them (Loans), ensuring no financial loose ends.

### Key Capabilities:
- **Categorization**: Separate tabs for "Who owes me" (Loans) and "Who I owe" (Debts).
- **Contact Integration**: Store contact names and phone numbers for each record.
- **Smart Reminders**: Send pre-formatted "gentle reminder" messages via SMS or messaging apps (Zalo, Messenger) directly from the app.
- **Payment Settlement**: 
    - **Mark as Paid**: Simply mark a debt as settled.
    - **Settle with Transaction**: Choose to automatically create a "Receive" (for loans) or "Spend" (for debts) transaction in a specific account, updating your balance instantly.
- **History Tracking**: Keeps a history of paid debts for future reference.

### Technical Implementation:
- **Store**: `useDebtStore.ts`
- **Tables**: `debts`
- **UI**: `app/debts.tsx`

---

## 3. Cloud Synchronization

Both features are fully integrated into Wally's cloud sync system:
- Data is stored locally in SQLite for offline access.
- Changes are pushed to Firebase Firestore automatically when online.
- All lists, items, and debt records are synced across all your devices.

## 4. UI Entry Points
Access these features through the **Settings > Advanced Section**:
- **Shopping List**: Icon: `ShoppingBag`, Color: Indigo
- **Debt Tracking**: Icon: `HandCoins`, Color: Emerald

import { getDb } from "../db/client";

export class SmartCategorization {
  private static keywordMap: Record<string, string> = {
    // Ăn uống
    grab: "eating",
    shopeefood: "eating",
    phở: "eating",
    cơm: "eating",
    cafe: "eating",
    coffee: "eating",
    "trà sữa": "eating",
    bún: "eating",
    "nhà hàng": "eating",

    // Di chuyển
    xăng: "transport",
    "grab car": "transport",
    "grab bike": "transport",
    be: "transport",
    "vé máy bay": "transport",
    taxi: "transport",
    bus: "transport",
    "gửi xe": "transport",

    // Mua sắm
    shopee: "shopping",
    lazada: "shopping",
    tiki: "shopping",
    "quần áo": "shopping",
    "siêu thị": "shopping",
    winmart: "shopping",
    "coop mart": "shopping",

    // Giải trí
    netflix: "entertainment",
    spotify: "entertainment",
    "rạp phim": "entertainment",
    cgv: "entertainment",
    game: "entertainment",
    "nạp thẻ": "entertainment",

    // Hóa đơn
    điện: "bills",
    nước: "bills",
    internet: "bills",
    wifi: "bills",
    "điện thoại": "bills",
    iCloud: "bills",
  };

  /**
   * Gợi ý danh mục dựa trên ghi chú
   */
  static async suggestCategory(note: string): Promise<string | null> {
    if (!note) return null;

    const lowerNote = note.toLowerCase();

    // 1. Kiểm tra từ bộ map từ khóa tĩnh
    for (const [keyword, categorySlug] of Object.entries(this.keywordMap)) {
      if (lowerNote.includes(keyword)) {
        // Tìm categoryId thật từ database dựa trên slug (name hoặc icon)
        return await this.getCategoryIdBySlug(categorySlug);
      }
    }

    // 2. Kiểm tra từ lịch sử người dùng (Smart Memory)
    // Tìm giao dịch gần nhất có ghi chú tương tự
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<any>(
        "SELECT category_id FROM transactions WHERE note LIKE ? AND is_deleted = 0 ORDER BY date DESC LIMIT 1",
        [`%${note}%`],
      );
      if (row) return row.category_id;
    } catch (e) {
      console.error("Smart memory failed:", e);
    }

    return null;
  }

  private static async getCategoryIdBySlug(
    slug: string,
  ): Promise<string | null> {
    try {
      const db = await getDb();
      // Giả định categories có trường icon hoặc tên khớp với slug
      // Ở đây tôi tìm theo icon (mapping đơn giản)
      const iconMap: Record<string, string> = {
        eating: "Utensils",
        transport: "Car",
        shopping: "ShoppingBag",
        entertainment: "Gamepad2",
        bills: "Receipt",
      };

      const iconName = iconMap[slug];
      if (!iconName) return null;

      const category = await db.getFirstAsync<any>(
        "SELECT id FROM categories WHERE icon = ? AND is_deleted = 0 LIMIT 1",
        [iconName],
      );
      return category?.id || null;
    } catch (e) {
      console.error("Get category by slug failed:", e);
      return null;
    }
  }
}

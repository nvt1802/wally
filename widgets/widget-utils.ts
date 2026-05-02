"use no memo";
import { getDb } from "@/db/client";

export async function getWidgetData() {
  try {
    const db = await getDb();

    // Calculate total balance from all active accounts
    const result = await db.getFirstAsync<{ total: number }>(
      "SELECT SUM(current_balance) as total FROM accounts WHERE is_deleted = 0",
    );

    const totalBalance = result?.total || 0;

    // Get last sync or update time
    const lastUpdate = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return {
      totalBalance: totalBalance.toLocaleString("vi-VN"),
      currency: "VND",
      lastUpdate,
    };
  } catch (error) {
    console.error("Failed to get widget data:", error);
    return {
      totalBalance: "0",
      currency: "VND",
      lastUpdate: "--:--",
    };
  }
}

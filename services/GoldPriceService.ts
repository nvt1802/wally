export interface GoldPriceEntry {
  code: string;
  name: string;
  buyPrice: number;
  sellPrice: number;
  unit: string;
  source: string;
  effectiveAt: string;
}

const GOLD_PRICES_LATEST_URL =
  "https://tinthanhduymong.vn/api/v2/gold-prices/latest";

export class GoldPriceService {
  static async fetchLatestGoldPrices(): Promise<GoldPriceEntry[]> {
    const response = await fetch(GOLD_PRICES_LATEST_URL, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Gold price API error: ${response.status}`);
    }

    const json = await response.json();
    if (!json?.success || !Array.isArray(json?.data)) {
      throw new Error("Invalid gold price API response");
    }

    return json.data
      .filter((item: any) => item?.price)
      .map((item: any) => ({
        code: String(item.code || ""),
        name: String(item.name || item.code || ""),
        buyPrice: Math.round(parseFloat(item.price.buy_price) || 0),
        sellPrice: Math.round(parseFloat(item.price.sell_price) || 0),
        unit: String(item.price.unit || "chỉ"),
        source: String(item.price.source || ""),
        effectiveAt: String(
          item.price.effective_at || item.price.updated_at || "",
        ),
      }));
  }
}

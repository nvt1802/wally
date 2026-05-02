import { auth } from "@/lib/firebase";
import { Transaction } from "@/types";
import i18next, { t } from "i18next";

export interface AIForecastResult {
  forecastAmount: number;
  insights: string[];
  analysis: string;
}

export class AIService {
  private static getGeminiUrl() {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    // Using Gemini 3 Flash for near-instant forecasting and insights
    return `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  }

  static async getSpendingForecast(
    transactions: Transaction[],
    totalIncome: number,
    totalExpense: number,
    monthName: string,
  ): Promise<AIForecastResult> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("User not logged in");

      // Prepare a summarized list of transactions to save tokens and focus AI
      const summary = transactions.map((t) => ({
        amount: t.amount,
        type: t.type,
        category: t.categoryId, // Ideally we'd resolve category name here, but ID works if we provide context
        date: t.date,
        note: t.note,
      }));

      const lang = i18next.language;
      const prompt = `
        Bạn là một chuyên gia phân tích tài chính cá nhân. Dưới đây là dữ liệu chi tiêu của tôi trong tháng ${monthName}.
        - Tổng thu nhập hiện tại: ${totalIncome} VND
        - Tổng chi tiêu hiện tại: ${totalExpense} VND
        - Danh sách giao dịch: ${JSON.stringify(summary.slice(0, 50))} (chỉ lấy 50 giao dịch gần nhất)

        Nhiệm vụ:
        1. Dự báo tổng chi tiêu cuối tháng này (số dương).
        2. Đưa ra 3 nhận xét/lời khuyên ngắn gọn (dưới 15 từ mỗi câu) về thói quen chi tiêu.
        3. Phân tích ngắn gọn về xu hướng (dưới 30 từ).

        Trả về kết quả DUY NHẤT dưới dạng JSON với cấu trúc:
        {
          "forecastAmount": number,
          "insights": ["chuỗi 1", "chuỗi 2", "chuỗi 3"],
          "analysis": "chuỗi phân tích"
        }
        Ngôn ngữ phản hồi: ${lang === "vi" ? "Tiếng Việt" : "English"}.
        Chỉ trả về JSON, không kèm giải thích.
      `;

      const response = await fetch(this.getGeminiUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            response_mime_type: "application/json",
          },
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(`Gemini Error: ${data.error.message}`);
      }

      let textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!textResponse) throw new Error("AI không phản hồi");

      const parsed = JSON.parse(textResponse);

      return {
        forecastAmount: parsed.forecastAmount || totalExpense,
        insights: parsed.insights || [],
        analysis: parsed.analysis || "",
      };
    } catch (error) {
      console.error("AI Forecast Error:", error);
      // Fallback to simple calculation if AI fails
      const today = new Date();
      const daysInMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0,
      ).getDate();
      const elapsedDays = Math.max(1, today.getDate());
      const simpleForecast = (totalExpense / elapsedDays) * daysInMonth;

      return {
        forecastAmount: simpleForecast,
        insights: [
          t("reports.ai_error_fallback", "Đang cập nhật phân tích AI..."),
        ],
        analysis: "",
      };
    }
  }
}

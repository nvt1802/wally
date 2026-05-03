import * as FileSystem from "expo-file-system/legacy";
import { useSettingsStore } from "../store/useSettingsStore";

export interface OCRResult {
  amount?: number;
  date?: string;
  merchant?: string;
  rawText: string;
  source?: "ocr" | "voice";
}

export class OCRService {
  private static getGeminiUrl() {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    const model = useSettingsStore.getState().aiModel;
    return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  }

  static async scanReceipt(imageUri: string): Promise<OCRResult> {
    try {
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: "base64",
      });

      const prompt = `Trích xuất dữ liệu từ hóa đơn này. Trả về DUY NHẤT một đối tượng JSON với các trường: 
      amount (số, tổng tiền), date (chuỗi, định dạng YYYY-MM-DD), merchant (chuỗi, tên cửa hàng). 
      Nếu không tìm thấy trường nào, hãy để null. Không trả về bất kỳ văn bản nào khác ngoài JSON.`;

      const response = await fetch(this.getGeminiUrl(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: "image/jpeg",
                    data: base64,
                  },
                },
              ],
            },
          ],
        }),
      });

      const data = await response.json();
      console.log("Gemini Response:", JSON.stringify(data, null, 2));

      if (data.error) {
        throw new Error(`Gemini Error: ${data.error.message}`);
      }

      let textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!textResponse) throw new Error("AI không phản hồi dữ liệu");

      // Làm sạch textResponse nếu AI trả về kèm markdown ```json ... ```
      textResponse = textResponse.replace(/```json|```/g, "").trim();

      try {
        const parsed = JSON.parse(textResponse);
        return {
          amount: parsed.amount || 0,
          date: parsed.date || new Date().toISOString(),
          merchant: parsed.merchant || "Unknown",
          rawText: textResponse,
          source: "ocr",
        };
      } catch (e) {
        console.error("JSON Parse Error:", textResponse, e);
        throw new Error("Lỗi phân tích dữ liệu từ AI");
      }
    } catch (error) {
      console.error("OCR Error Details:", error);
      throw error;
    }
  }
}

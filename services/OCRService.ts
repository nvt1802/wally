import * as FileSystem from "expo-file-system/legacy";
import { useSettingsStore } from "../store/useSettingsStore";
import { AIService } from "./AIService";
import { AIUsageService } from "./AIUsageService";
import { LocalLLMService } from "./LocalLLMService";

export interface OCRResult {
  amount?: number;
  date?: string;
  merchant?: string;
  rawText: string;
  source?: "ocr" | "voice";
}

export interface BatchOCRItem {
  amount: number;
  type: "expense" | "income";
  date: string;
  note: string;
  categoryName?: string;
}

/**
 * Parse chuỗi ngày giờ từ AI ("YYYY-MM-DD HH:mm:ss", "YYYY-MM-DD HH:mm", "HH:mm", v.v.)
 * thành ISO string theo giờ địa phương.
 */
function parseTransferDateTime(dateTimeStr?: string | null): string {
  const now = new Date();
  if (!dateTimeStr || typeof dateTimeStr !== "string") {
    return now.toISOString();
  }

  const trimmed = dateTimeStr.trim();

  // Trường hợp chỉ có giờ: "HH:mm" hoặc "HH:mm:ss"
  const timeOnlyMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (timeOnlyMatch) {
    const [, h, m, s] = timeOnlyMatch;
    const d = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      Number(h),
      Number(m),
      Number(s || 0),
    );
    return isNaN(d.getTime()) ? now.toISOString() : d.toISOString();
  }

  // Trường hợp "YYYY-MM-DD HH:mm" hoặc "YYYY-MM-DD HH:mm:ss" hoặc "YYYY-MM-DDTHH:mm:ss"
  const fullMatch = trimmed.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{2})(?::(\d{2}))?)?/,
  );
  if (fullMatch) {
    const [, year, month, day, h, m, s] = fullMatch;
    const d = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      h !== undefined ? Number(h) : now.getHours(),
      m !== undefined ? Number(m) : now.getMinutes(),
      s !== undefined ? Number(s) : 0,
    );
    return isNaN(d.getTime()) ? now.toISOString() : d.toISOString();
  }

  const fallback = new Date(trimmed);
  return isNaN(fallback.getTime()) ? now.toISOString() : fallback.toISOString();
}

export class OCRService {
  private static getGeminiUrl() {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    const model = useSettingsStore.getState().aiModelOCR;
    return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  }

  static async scanReceipt(imageUri: string): Promise<OCRResult> {
    try {
      const ocrModel = useSettingsStore.getState().aiModelOCR;
      const isLocal = LocalLLMService.isLocalModel(ocrModel);

      const prompt = isLocal
        ? `Extract the total amount, date, and store/recipient name from this image. Reply ONLY with valid JSON: {"amount": 50000, "date": "YYYY-MM-DD", "merchant": "name"}.`
        : `Trích xuất dữ liệu từ hóa đơn này. Trả về DUY NHẤT một đối tượng JSON với các trường: 
      amount (số, tổng tiền), date (chuỗi, định dạng YYYY-MM-DD), merchant (chuỗi, tên cửa hàng). 
      Nếu không tìm thấy trường nào, hãy để null. Không trả về bất kỳ văn bản nào khác ngoài JSON.`;

      let textResponse = "";

      if (LocalLLMService.isLocalModel(ocrModel)) {
        try {
          const localRes = await LocalLLMService.generateVisionCompletion(
            ocrModel,
            prompt,
            [imageUri],
            { maxTokens: 256, temperature: 0.1 },
          );
          AIUsageService.recordSuccess("ocr", ocrModel, {
            totalTokenCount: localRes.totalTokens,
          }).catch(console.error);
          textResponse = localRes.text;
        } catch (localErr) {
          await AIUsageService.recordError("ocr", ocrModel, localErr);
          throw localErr;
        }
      } else {
        const base64 = await FileSystem.readAsStringAsync(imageUri, {
          encoding: "base64",
        });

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
          await AIService.handleModelError(data.error, "ocr");
          throw new Error(`Gemini Error: ${data.error.message}`);
        }

        AIUsageService.recordSuccess(
          "ocr",
          useSettingsStore.getState().aiModelOCR,
          data.usageMetadata,
        ).catch(console.error);

        textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      }
      if (!textResponse) throw new Error("AI không phản hồi dữ liệu");

      try {
        const parsed = AIService.cleanJSON(textResponse);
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

  /**
   * Quét 1 hoặc nhiều ảnh chụp màn hình app ngân hàng (biên lai chuyển khoản hoặc lịch sử giao dịch)
   * và trích xuất danh sách giao dịch kèm giờ chuyển khoản chính xác.
   */
  static async scanBankTransferImages(
    imageUris: string[],
    categoryNames: string[] = [],
  ): Promise<BatchOCRItem[]> {
    if (!imageUris || imageUris.length === 0) return [];

    try {
      const todayStr = new Date().toISOString().slice(0, 10);

      const categoryHint =
        categoryNames.length > 0
          ? `Danh sách danh mục hiện có của người dùng: ${categoryNames.join(", ")}. Hãy chọn categoryName phù hợp nhất trong danh sách này nếu có thể.`
          : "";

      const ocrModel = useSettingsStore.getState().aiModelOCR;
      const isLocal = LocalLLMService.isLocalModel(ocrModel);

      const prompt = isLocal
        ? `Read the text in the attached ${imageUris.length} image(s) and list every item shown with its numeric amount (integer VND, no dots/commas), direction ("expense" for outgoing/minus or "income" for incoming/plus), timestamp ("YYYY-MM-DD HH:mm:ss", default date ${todayStr} if only time is shown), and short description.
Reply ONLY with JSON:
{"transactions":[{"amount":50000,"type":"expense","dateTime":"${todayStr} 12:00:00","note":"short description","categoryName":null}]}`
        : `Bạn là trợ lý trích xuất giao dịch từ ảnh chụp màn hình ứng dụng ngân hàng / ví điện tử Việt Nam (biên lai chuyển khoản hoặc danh sách lịch sử giao dịch).
Hôm nay là ngày ${todayStr}.
Hãy trích xuất TẤT CẢ các giao dịch có trong ${imageUris.length} ảnh đính kèm.
Mỗi ảnh có thể chứa 1 biên lai hoặc nhiều dòng lịch sử giao dịch.
${categoryHint}

Trả về DUY NHẤT một đối tượng JSON theo định dạng:
{
  "transactions": [
    {
      "amount": 50000,
      "type": "expense",
      "dateTime": "YYYY-MM-DD HH:mm:ss",
      "note": "Nội dung chuyển khoản hoặc tên người/cửa hàng nhận",
      "categoryName": "Tên danh mục phù hợp hoặc null"
    }
  ]
}

Quy tắc bắt buộc:
- "amount": số nguyên dương (VNĐ), bỏ dấu phẩy/chấm/ký hiệu tiền tệ.
- "type": "expense" nếu là chuyển tiền đi/thanh toán/trừ tiền (-), "income" nếu là nhận tiền/cộng tiền (+). Mặc định là "expense".
- "dateTime": trích xuất CHÍNH XÁC ngày và giờ chuyển khoản hiển thị trên ảnh theo định dạng "YYYY-MM-DD HH:mm:ss" (hoặc "YYYY-MM-DD HH:mm"). Nếu ảnh chỉ hiển thị giờ (VD: "20:15") mà không có ngày, hãy ghép với ngày hôm nay (${todayStr}). Nếu chỉ có ngày mà không có giờ, chỉ ghi "YYYY-MM-DD".
- "note": ngắn gọn, ưu tiên nội dung chuyển khoản hoặc tên người nhận/đơn vị thanh toán.
- Không trả về bất kỳ văn bản giải thích hay markdown nào ngoài JSON.`;

      let textResponse = "";

      if (LocalLLMService.isLocalModel(ocrModel)) {
        try {
          const localRes = await LocalLLMService.generateVisionCompletion(
            ocrModel,
            prompt,
            imageUris,
            { maxTokens: 768, temperature: 0.1 },
          );
          AIUsageService.recordSuccess("ocr", ocrModel, {
            totalTokenCount: localRes.totalTokens,
          }).catch(console.error);
          textResponse = localRes.text;
        } catch (localErr) {
          await AIUsageService.recordError("ocr", ocrModel, localErr);
          throw localErr;
        }
      } else {
        const imageParts = await Promise.all(
          imageUris.map(async (uri) => {
            const base64 = await FileSystem.readAsStringAsync(uri, {
              encoding: "base64",
            });
            return {
              inline_data: {
                mime_type: "image/jpeg",
                data: base64,
              },
            };
          }),
        );

        const response = await fetch(this.getGeminiUrl(), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }, ...imageParts],
              },
            ],
          }),
        });

        const data = await response.json();
        if (data.error) {
          await AIService.handleModelError(data.error, "ocr");
          throw new Error(`Gemini Error: ${data.error.message}`);
        }

        AIUsageService.recordSuccess(
          "ocr",
          useSettingsStore.getState().aiModelOCR,
          data.usageMetadata,
        ).catch(console.error);

        textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      }
      if (!textResponse) throw new Error("AI không phản hồi dữ liệu");

      const parsed = AIService.cleanJSON(textResponse);
      const rawList = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.transactions)
          ? parsed.transactions
          : [];

      return rawList
        .filter((item: any) => Number(item?.amount) > 0)
        .map((item: any) => ({
          amount: Math.round(Number(item.amount)),
          type: item.type === "income" ? "income" : "expense",
          date: parseTransferDateTime(item.dateTime || item.date),
          note: String(item.note || "").trim(),
          categoryName: item.categoryName ? String(item.categoryName).trim() : undefined,
        }));
    } catch (error) {
      console.error("Batch OCR Error Details:", error);
      throw error;
    }
  }
}

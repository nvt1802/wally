import { auth } from "@/lib/firebase";
import { Transaction } from "@/types";
import i18next, { t } from "i18next";
import { useSettingsStore } from "../store/useSettingsStore";
import { AIUsageService } from "./AIUsageService";
import { ChatMessageInput, LocalLLMService } from "./LocalLLMService";

export interface AIForecastResult {
  forecastAmount: number;
  insights: string[];
  analysis: string;
}

export class AIService {
  private static getGeminiUrl(feature?: "chat" | "voice" | "forecast" | "ocr") {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    const store = useSettingsStore.getState();

    let model = store.aiModel;
    if (feature === "chat") model = store.aiModelChat;
    else if (feature === "voice") model = store.aiModelVoice;
    else if (feature === "forecast") model = store.aiModelForecast;
    else if (feature === "ocr") model = store.aiModelOCR;

    return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  }

  static async listModels(): Promise<any[]> {
    try {
      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      );
      const data = await response.json();

      if (data.error) {
        throw new Error(`Gemini Error: ${data.error.message}`);
      }

      // Filter models that support text/multimodal generateContent (exclude TTS/embedding/image-gen)
      return (data.models || []).filter((m: any) => {
        const name = String(m.name || "").toLowerCase();
        return (
          m.supportedGenerationMethods?.includes("generateContent") &&
          !name.includes("tts") &&
          !name.includes("embedding") &&
          !name.includes("imagen") &&
          !name.includes("veo")
        );
      });
    } catch (error) {
      console.error("AIService - List Models Error:", error);
      return [];
    }
  }

  public static async handleModelError(
    error: any,
    feature?: "chat" | "voice" | "forecast" | "ocr",
  ) {
    console.error(
      `AIService - Model Error (${feature || "global"}) detected, attempting fallback:`,
      error,
    );
    const store = useSettingsStore.getState();
    const {
      aiModel,
      aiModelChat,
      aiModelVoice,
      aiModelForecast,
      aiModelOCR,
      availableModels,
      updateAIModel,
    } = store;

    let currentModel = aiModel;
    if (feature === "chat") currentModel = aiModelChat;
    else if (feature === "voice") currentModel = aiModelVoice;
    else if (feature === "forecast") currentModel = aiModelForecast;
    else if (feature === "ocr") currentModel = aiModelOCR;

    if (feature) {
      await AIUsageService.recordError(feature, currentModel, error);
    }

    // Không tự động chuyển model local sang cloud
    if (LocalLLMService.isLocalModel(currentModel)) {
      return;
    }

    const cloudCandidates = availableModels.filter((m) => {
      const name = String(m.name || "").toLowerCase();
      return (
        !name.includes("tts") &&
        !name.includes("embedding") &&
        !name.includes("imagen") &&
        !name.includes("veo")
      );
    });

    if (cloudCandidates.length > 1) {
      const currentIndex = cloudCandidates.findIndex(
        (m) => m.name === currentModel,
      );
      const nextIndex = (currentIndex + 1) % cloudCandidates.length;
      const nextModel = cloudCandidates[nextIndex].name;

      console.log(
        `AIService - Switching ${feature || "global"} from ${currentModel} to ${nextModel}`,
      );
      await updateAIModel(nextModel, feature);
    }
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

      const summary = transactions.map((t) => ({
        amount: t.amount,
        type: t.type,
        category: t.categoryId,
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

      const model = useSettingsStore.getState().aiModelForecast;

      if (LocalLLMService.isLocalModel(model)) {
        try {
          const localRes = await LocalLLMService.generateCompletion(
            model,
            [{ role: "user", content: prompt }],
            { maxTokens: 384, temperature: 0.2 },
          );
          AIUsageService.recordSuccess("forecast", model, {
            totalTokenCount: localRes.totalTokens,
          }).catch(console.error);
          const parsed = this.cleanJSON(localRes.text);
          return {
            forecastAmount: parsed.forecastAmount || totalExpense,
            insights: parsed.insights || [],
            analysis: parsed.analysis || "",
          };
        } catch (localErr) {
          await AIUsageService.recordError("forecast", model, localErr);
          throw localErr;
        }
      }

      const isGemma = model.includes("gemma");

      const generationConfig: any = {};
      if (!isGemma) {
        generationConfig.response_mime_type = "application/json";
      }

      const response = await fetch(this.getGeminiUrl("forecast"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig,
        }),
      });

      const data = await response.json();

      if (data.error) {
        await this.handleModelError(data.error, "forecast");
        throw new Error(`Gemini Error: ${data.error.message}`);
      }

      AIUsageService.recordSuccess(
        "forecast",
        useSettingsStore.getState().aiModelForecast,
        data.usageMetadata,
      ).catch(console.error);

      let textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!textResponse) throw new Error("AI không phản hồi");

      const parsed = this.cleanJSON(textResponse);

      return {
        forecastAmount: parsed.forecastAmount || totalExpense,
        insights: parsed.insights || [],
        analysis: parsed.analysis || "",
      };
    } catch (error) {
      console.error("AI Forecast Error:", error);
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
          t(
            "reports.ai_error_fallback",
            "Duy trì thói quen để AI phân tích tốt hơn",
          ),
        ],
        analysis: "",
      };
    }
  }

  public static cleanJSON(text: string): any {
    try {
      let cleaned = text.trim();
      if (cleaned.includes("```")) {
        const matches = cleaned.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
        if (matches && matches[1]) {
          cleaned = matches[1].trim();
        }
      }
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
      }
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("JSON Clean Error:", e, "Raw text:", text);
      return {};
    }
  }

  static async parseVoiceTransaction(text: string): Promise<any> {
    const model = useSettingsStore.getState().aiModelVoice;
    const isGemma = model.includes("gemma");

    try {
      const categories = [
        "Ăn uống",
        "Di chuyển",
        "Mua sắm",
        "Giải trí",
        "Sức khỏe",
        "Giáo dục",
        "Hóa đơn",
        "Lương",
        "Tiết kiệm",
        "Khác",
      ];

      const prompt = `
        Phân tích câu nói sau để trích xuất thông tin giao dịch tài chính: "${text}"
        Trả về JSON với các trường:
        - amount: number (số tiền)
        - type: "expense" hoặc "income"
        - categoryName: tên hạng mục phù hợp nhất từ danh sách: ${categories.join(", ")}
        - note: chuỗi (mô tả ngắn gọn nội dung)
        Chỉ trả về JSON, không kèm giải thích. ${isGemma ? "Đảm bảo định dạng JSON hợp lệ." : ""}
      `;

      const generationConfig: any = {};
      if (!isGemma) {
        generationConfig.response_mime_type = "application/json";
      }

      if (LocalLLMService.isLocalModel(model)) {
        try {
          const localRes = await LocalLLMService.generateCompletion(
            model,
            [{ role: "user", content: prompt }],
            { maxTokens: 256, temperature: 0.1 },
          );
          AIUsageService.recordSuccess("voice", model, {
            totalTokenCount: localRes.totalTokens,
          }).catch(console.error);
          return this.cleanJSON(localRes.text);
        } catch (localErr) {
          await AIUsageService.recordError("voice", model, localErr);
          return {};
        }
      }

      const response = await fetch(this.getGeminiUrl("voice"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig,
        }),
      });

      const data = await response.json();

      if (data.error) {
        await this.handleModelError(data.error, "voice");
        return {};
      }

      AIUsageService.recordSuccess(
        "voice",
        model,
        data.usageMetadata,
      ).catch(console.error);

      const textResponse =
        data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      return this.cleanJSON(textResponse);
    } catch (error) {
      console.error("AIService - Voice Parse Error:", error);
      return {};
    }
  }

  static async chatWithWally(
    userInput: string,
    context: any,
    history: any[] = [],
  ): Promise<string> {
    const lang = context.language === "vi" ? "Tiếng Việt" : "English";

    try {
      const accountsList = context.accounts
        .map(
          (a: any) =>
            `- ${a.name} (${a.type}): ${a.balance.toLocaleString("vi-VN")} VND`,
        )
        .join("\n");

      const recentTransactions = context.transactions.slice(0, 20);
      const incomeList = recentTransactions
        .filter((t: any) => t.type === "income")
        .map(
          (t: any) =>
            `- ${t.date}: ${t.category} | +${t.amount.toLocaleString("vi-VN")} VND | ${t.note || ""}`,
        )
        .join("\n");
      const expenseList = recentTransactions
        .filter((t: any) => t.type === "expense")
        .map(
          (t: any) =>
            `- ${t.date}: ${t.category} | -${t.amount.toLocaleString("vi-VN")} VND | ${t.note || ""}`,
        )
        .join("\n");
      const transferList = recentTransactions
        .filter((t: any) => t.type === "transfer")
        .map(
          (t: any) =>
            `- ${t.date}: Chuyển từ/đến ${t.category} | ${t.amount.toLocaleString("vi-VN")} VND | ${t.note || ""}`,
        )
        .join("\n");

      const systemInstruction =
        lang === "Tiếng Việt"
          ? "Bạn là Wally AI - chuyên gia tài chính cá nhân. Nhiệm vụ của bạn là trò chuyện và tư vấn cho người dùng dựa trên dữ liệu dưới đây."
          : "You are Wally AI - a personal finance expert. Your mission is to chat and advise the user based on the data provided below.";

      const systemPrompt =
        lang === "Tiếng Việt"
          ? `
${systemInstruction}

DANH SÁCH TÀI KHOẢN:
${accountsList}

CÁC KHOẢN THU NHẬP:
${incomeList || "Không có giao dịch thu nhập."}

CÁC KHOẢN CHI TIÊU:
${expenseList || "Không có giao dịch chi tiêu."}

CÁC KHOẢN CHUYỂN TIỀN:
${transferList || "Không có giao dịch chuyển tiền."}

NGÀY HIỆN TẠI: ${context.currentDate}

QUY TẮC PHẢN HỒI QUAN TRỌNG:
1. TUYỆT ĐỐI KHÔNG trả về định dạng JSON hoặc code thô.
2. Luôn trả lời bằng văn bản tự nhiên, thân thiện bằng Tiếng Việt.
3. Sử dụng Markdown để định dạng: 
   - Dùng **in đậm** cho số tiền và hạng mục quan trọng.
   - Dùng bảng (table) hoặc danh sách (bullet points) để liệt kê số liệu chi tiết.
   - Phân đoạn rõ ràng để dễ đọc.
4. Khi phân tích chi tiêu, hãy đưa ra nhận xét thông minh thay vì chỉ liệt kê lại số liệu.
`
          : `
${systemInstruction}

ACCOUNTS LIST:
${accountsList}

INCOME TRANSACTIONS:
${incomeList || "No income transactions."}

EXPENSE TRANSACTIONS:
${expenseList || "No expense transactions."}

TRANSFER TRANSACTIONS:
${transferList || "No transfer transactions."}

CURRENT DATE: ${context.currentDate}

IMPORTANT RESPONSE RULES:
1. NEVER return JSON or raw code format.
2. Always respond in natural, friendly English.
3. Use Markdown for formatting:
   - Use **bold** for amounts and important categories.
   - Use tables or bullet points for detailed data.
   - Use clear paragraphs for readability.
4. When analyzing spending, provide smart insights instead of just listing numbers.
`;

      const contents = history.map((msg) => ({
        role: msg.sender === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      }));

      const questionPrefix = lang === "Tiếng Việt" ? "Câu hỏi:" : "Question:";
      contents.push({
        role: "user",
        parts: [{ text: `${systemPrompt}\n\n${questionPrefix} ${userInput}` }],
      });

      const chatModel = useSettingsStore.getState().aiModelChat;
      if (LocalLLMService.isLocalModel(chatModel)) {
        try {
          const localMessages: ChatMessageInput[] = [
            { role: "system", content: systemPrompt },
            ...history.slice(-6).map((msg) => ({
              role: (msg.sender === "user" ? "user" : "assistant") as
                | "user"
                | "assistant",
              content: msg.text,
            })),
            { role: "user", content: userInput },
          ];
          const localRes = await LocalLLMService.generateCompletion(
            chatModel,
            localMessages,
            { maxTokens: 512, temperature: 0.6 },
          );
          AIUsageService.recordSuccess("chat", chatModel, {
            totalTokenCount: localRes.totalTokens,
          }).catch(console.error);
          return localRes.text;
        } catch (localErr) {
          await AIUsageService.recordError("chat", chatModel, localErr);
          throw localErr;
        }
      }

      const generationConfig: any = {};
      // Chat should NOT use JSON mode as it needs to return conversational Markdown

      const response = await fetch(this.getGeminiUrl("chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          generationConfig,
        }),
      });

      const data = await response.json();

      if (data.error) {
        await this.handleModelError(data.error, "chat");
        throw new Error(`Gemini Error: ${data.error.message}`);
      }

      AIUsageService.recordSuccess(
        "chat",
        useSettingsStore.getState().aiModelChat,
        data.usageMetadata,
      ).catch(console.error);

      let aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

      // Safeguard: Nếu AI vẫn cố tình trả về JSON, ta sẽ trích xuất phần 'summary' hoặc format lại
      if (aiText.trim().startsWith("{") && aiText.trim().endsWith("}")) {
        try {
          const parsed = JSON.parse(aiText);
          if (parsed.summary) {
            aiText = parsed.summary;
            if (
              parsed.recommendations &&
              Array.isArray(parsed.recommendations)
            ) {
              aiText +=
                "\n\n**Lời khuyên:**\n" +
                parsed.recommendations.map((r: string) => `- ${r}`).join("\n");
            }
          } else {
            // Nếu không có summary, format lại toàn bộ key-value thành text
            aiText =
              "Tôi đã phân tích dữ liệu của bạn:\n" +
              Object.entries(parsed)
                .map(
                  ([key, value]) =>
                    `- **${key}**: ${typeof value === "object" ? JSON.stringify(value) : value}`,
                )
                .join("\n");
          }
        } catch (e) {
          console.error("AIService - Chat Parse Error:", e);
          // Nếu parse lỗi thì giữ nguyên text
        }
      }

      return (
        aiText ||
        t("ai_advisor.error", "Xin lỗi, tôi không thể trả lời lúc này.")
      );
    } catch (error) {
      console.error("AIService - Chat Error:", error);
      return t("common.error", "Tôi đang gặp lỗi kết nối.");
    }
  }
}

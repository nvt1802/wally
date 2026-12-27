import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import type { LlamaContext } from "llama.rn";

export const LOCAL_MODEL_PREFIX = "local:";

export interface LocalModelPreset {
  id: string;
  fileName: string;
  displayName: string;
  description: string;
  sizeLabel: string;
  downloadUrl: string;
  isVision?: boolean;
  mmprojFileName?: string;
  mmprojDownloadUrl?: string;
}

export interface LocalModelInfo {
  modelKey: string; // "local:<fileName>"
  fileName: string;
  displayName: string;
  description: string;
  sizeLabel: string;
  downloadUrl?: string;
  isDownloaded: boolean;
  fileSizeBytes?: number;
  isCustom: boolean;
  isVision?: boolean;
}

export const LOCAL_GGUF_PRESETS: LocalModelPreset[] = [
  {
    id: "qwen2.5-0.5b",
    fileName: "qwen2.5-0.5b-instruct-q4_k_m.gguf",
    displayName: "Qwen 2.5 0.5B (Nhẹ)",
    description: "Siêu nhẹ, phản hồi nhanh, phù hợp nhập liệu & chat cơ bản.",
    sizeLabel: "~490 MB",
    downloadUrl:
      "https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf",
  },
  {
    id: "qwen2.5-1.5b",
    fileName: "qwen2.5-1.5b-instruct-q4_k_m.gguf",
    displayName: "Qwen 2.5 1.5B (Khuyên dùng)",
    description: "Hỗ trợ tiếng Việt tốt, cân bằng tốc độ và độ thông minh.",
    sizeLabel: "~1.1 GB",
    downloadUrl:
      "https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf",
  },
  {
    id: "llama-3.2-1b",
    fileName: "Llama-3.2-1B-Instruct-Q4_K_M.gguf",
    displayName: "Llama 3.2 1B",
    description: "Mô hình gọn nhẹ từ Meta, tốc độ suy luận tốt trên mobile.",
    sizeLabel: "~808 MB",
    downloadUrl:
      "https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf",
  },
  {
    id: "gemma-2-2b",
    fileName: "gemma-2-2b-it-Q4_K_M.gguf",
    displayName: "Gemma 2 2B",
    description: "Hiểu ngữ cảnh sâu hơn, phù hợp máy RAM >= 6GB.",
    sizeLabel: "~1.7 GB",
    downloadUrl:
      "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf",
  },
  {
    id: "smolvlm2-500m-vision",
    fileName: "SmolVLM2-500M-Video-Instruct-Q8_0.gguf",
    displayName: "SmolVLM2 500M (Vision OCR)",
    description:
      "Mô hình Vision siêu nhẹ (~636 MB kèm mmproj), hỗ trợ quét hóa đơn offline.",
    sizeLabel: "~636 MB",
    downloadUrl:
      "https://huggingface.co/ggml-org/SmolVLM2-500M-Video-Instruct-GGUF/resolve/main/SmolVLM2-500M-Video-Instruct-Q8_0.gguf",
    isVision: true,
    mmprojFileName: "mmproj-SmolVLM2-500M-Video-Instruct-f16.gguf",
    mmprojDownloadUrl:
      "https://huggingface.co/ggml-org/SmolVLM2-500M-Video-Instruct-GGUF/resolve/main/mmproj-SmolVLM2-500M-Video-Instruct-f16.gguf",
  },
  {
    id: "qwen2-vl-2b-vision",
    fileName: "Qwen2-VL-2B-Instruct-Q4_K_M.gguf",
    displayName: "Qwen2-VL 2B (Vision OCR)",
    description:
      "Đọc chữ tiếng Việt & ảnh ngân hàng chính xác hơn (~1.7 GB kèm mmproj).",
    sizeLabel: "~1.7 GB",
    downloadUrl:
      "https://huggingface.co/ggml-org/Qwen2-VL-2B-Instruct-GGUF/resolve/main/Qwen2-VL-2B-Instruct-Q4_K_M.gguf",
    isVision: true,
    mmprojFileName: "mmproj-Qwen2-VL-2B-Instruct-Q8_0.gguf",
    mmprojDownloadUrl:
      "https://huggingface.co/ggml-org/Qwen2-VL-2B-Instruct-GGUF/resolve/main/mmproj-Qwen2-VL-2B-Instruct-Q8_0.gguf",
  },
];

const getModelsDir = () => `${FileSystem.documentDirectory}local-models/`;

const formatBytes = (bytes: number): string => {
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
};

export interface ChatMessageInput {
  role: "system" | "user" | "assistant";
  content: string;
}

export class LocalLLMService {
  private static activeContext: LlamaContext | null = null;
  private static activeModelFile: string | null = null;
  private static activeDownload: FileSystem.DownloadResumable | null = null;
  private static activeDownloadFiles: string[] = [];
  private static activeCompletionPromise: Promise<any> | null = null;

  static isLocalModel(modelKey?: string | null): boolean {
    return Boolean(modelKey && modelKey.startsWith(LOCAL_MODEL_PREFIX));
  }

  static getFileNameFromKey(modelKey: string): string {
    return modelKey.startsWith(LOCAL_MODEL_PREFIX)
      ? modelKey.slice(LOCAL_MODEL_PREFIX.length)
      : modelKey;
  }

  static getDisplayName(modelKey: string): string {
    const fileName = this.getFileNameFromKey(modelKey);
    const preset = LOCAL_GGUF_PRESETS.find((p) => p.fileName === fileName);
    if (preset) return preset.displayName;
    return fileName.replace(/\.gguf$/i, "");
  }

  private static async ensureModelsDir(): Promise<string> {
    const dir = getModelsDir();
    const info = await FileSystem.getInfoAsync(dir);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    }
    return dir;
  }

  static async listModels(): Promise<LocalModelInfo[]> {
    const dir = await this.ensureModelsDir();
    const filesInDir = await FileSystem.readDirectoryAsync(dir).catch(
      () => [] as string[],
    );

    const fileInfoMap = new Map<string, number>();
    await Promise.all(
      filesInDir
        .filter((f) => f.toLowerCase().endsWith(".gguf"))
        .map(async (f) => {
          const info = await FileSystem.getInfoAsync(`${dir}${f}`);
          if (info.exists && !info.isDirectory) {
            fileInfoMap.set(f, info.size || 0);
          }
        }),
    );

    const mmprojFiles = new Set(
      LOCAL_GGUF_PRESETS.map((p) => p.mmprojFileName).filter(Boolean) as string[],
    );

    const presetList: LocalModelInfo[] = LOCAL_GGUF_PRESETS.map((preset) => {
      const mainSize = fileInfoMap.get(preset.fileName) || 0;
      const mmprojSize = preset.mmprojFileName
        ? fileInfoMap.get(preset.mmprojFileName) || 0
        : 0;
      const isDownloaded = preset.isVision
        ? mainSize > 0 && mmprojSize > 0
        : mainSize > 0;
      const totalBytes = mainSize + mmprojSize;

      return {
        modelKey: `${LOCAL_MODEL_PREFIX}${preset.fileName}`,
        fileName: preset.fileName,
        displayName: preset.displayName,
        description: preset.description,
        sizeLabel: isDownloaded ? formatBytes(totalBytes) : preset.sizeLabel,
        downloadUrl: preset.downloadUrl,
        isDownloaded,
        fileSizeBytes: isDownloaded ? totalBytes : undefined,
        isCustom: false,
        isVision: preset.isVision,
      };
    });

    const presetFileNames = new Set(LOCAL_GGUF_PRESETS.map((p) => p.fileName));
    const customList: LocalModelInfo[] = [];

    fileInfoMap.forEach((sizeBytes, fileName) => {
      if (
        !presetFileNames.has(fileName) &&
        !mmprojFiles.has(fileName) &&
        sizeBytes > 0
      ) {
        customList.push({
          modelKey: `${LOCAL_MODEL_PREFIX}${fileName}`,
          fileName,
          displayName: fileName.replace(/\.gguf$/i, ""),
          description: "Mô hình GGUF nhập từ thiết bị",
          sizeLabel: formatBytes(sizeBytes),
          isDownloaded: true,
          fileSizeBytes: sizeBytes,
          isCustom: true,
        });
      }
    });

    return [...customList, ...presetList];
  }

  private static async downloadSingleFile(
    url: string,
    targetPath: string,
    onProgress: (ratio: number) => void,
  ): Promise<void> {
    await FileSystem.deleteAsync(targetPath, { idempotent: true });

    const resumable = FileSystem.createDownloadResumable(
      url,
      targetPath,
      {},
      (dp) => {
        if (dp.totalBytesExpectedToWrite > 0) {
          onProgress(
            Math.min(
              1,
              Math.max(0, dp.totalBytesWritten / dp.totalBytesExpectedToWrite),
            ),
          );
        }
      },
    );

    this.activeDownload = resumable;
    const result = await resumable.downloadAsync();
    if (!result || result.status < 200 || result.status >= 300) {
      await FileSystem.deleteAsync(targetPath, { idempotent: true });
      throw new Error("Tải mô hình thất bại");
    }
  }

  static async downloadModel(
    preset: LocalModelPreset,
    onProgress: (progress: number) => void,
  ): Promise<string> {
    const dir = await this.ensureModelsDir();
    const targetPath = `${dir}${preset.fileName}`;
    const mmprojPath = preset.mmprojFileName
      ? `${dir}${preset.mmprojFileName}`
      : null;

    this.activeDownloadFiles = mmprojPath ? [targetPath, mmprojPath] : [targetPath];

    try {
      const hasMmproj = Boolean(preset.isVision && preset.mmprojDownloadUrl && mmprojPath);
      await this.downloadSingleFile(preset.downloadUrl, targetPath, (r) => {
        onProgress(hasMmproj ? r * 0.7 : r);
      });

      if (hasMmproj && preset.mmprojDownloadUrl && mmprojPath) {
        await this.downloadSingleFile(
          preset.mmprojDownloadUrl,
          mmprojPath,
          (r) => {
            onProgress(0.7 + r * 0.3);
          },
        );
      }

      onProgress(1);
      return `${LOCAL_MODEL_PREFIX}${preset.fileName}`;
    } finally {
      this.activeDownload = null;
      this.activeDownloadFiles = [];
    }
  }

  static async cancelDownload(): Promise<void> {
    if (this.activeDownload) {
      try {
        await this.activeDownload.pauseAsync();
      } catch {}
    }
    for (const filePath of this.activeDownloadFiles) {
      await FileSystem.deleteAsync(filePath, { idempotent: true }).catch(
        () => {},
      );
    }
    this.activeDownload = null;
    this.activeDownloadFiles = [];
  }

  static async importCustomModel(): Promise<LocalModelInfo | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    const asset = result.assets[0];
    const fileName = asset.name || `custom-${Date.now()}.gguf`;
    if (!fileName.toLowerCase().endsWith(".gguf")) {
      throw new Error("Vui lòng chọn tệp mô hình có định dạng .gguf");
    }

    const dir = await this.ensureModelsDir();
    const targetPath = `${dir}${fileName}`;
    await FileSystem.copyAsync({
      from: asset.uri,
      to: targetPath,
    });

    const info = await FileSystem.getInfoAsync(targetPath);
    const sizeBytes = info.exists && !info.isDirectory ? info.size || 0 : 0;

    return {
      modelKey: `${LOCAL_MODEL_PREFIX}${fileName}`,
      fileName,
      displayName: fileName.replace(/\.gguf$/i, ""),
      description: "Mô hình GGUF nhập từ thiết bị",
      sizeLabel: formatBytes(sizeBytes),
      isDownloaded: true,
      fileSizeBytes: sizeBytes,
      isCustom: true,
    };
  }

  static async deleteModel(modelKey: string): Promise<void> {
    const fileName = this.getFileNameFromKey(modelKey);
    if (this.activeModelFile === fileName && this.activeContext) {
      await this.activeContext.release().catch(() => {});
      this.activeContext = null;
      this.activeModelFile = null;
    }
    const dir = await this.ensureModelsDir();
    await FileSystem.deleteAsync(`${dir}${fileName}`, { idempotent: true });

    const preset = LOCAL_GGUF_PRESETS.find((p) => p.fileName === fileName);
    if (preset?.mmprojFileName) {
      await FileSystem.deleteAsync(`${dir}${preset.mmprojFileName}`, {
        idempotent: true,
      });
    }
  }

  private static async ensureContext(modelKey: string): Promise<LlamaContext> {
    const fileName = this.getFileNameFromKey(modelKey);
    const preset = LOCAL_GGUF_PRESETS.find((p) => p.fileName === fileName);

    if (this.activeContext && this.activeModelFile === fileName) {
      if (preset?.isVision && preset.mmprojFileName) {
        const enabled = await this.activeContext
          .isMultimodalEnabled()
          .catch(() => false);
        if (!enabled) {
          const dir = await this.ensureModelsDir();
          await this.activeContext.initMultimodal({
            path: `${dir}${preset.mmprojFileName}`,
            use_gpu: false,
            image_max_tokens: 512,
          });
        }
      }
      return this.activeContext;
    }

    const dir = await this.ensureModelsDir();
    const modelPath = `${dir}${fileName}`;
    const info = await FileSystem.getInfoAsync(modelPath);
    if (!info.exists) {
      throw new Error(
        `Không tìm thấy file mô hình local (${fileName}). Vui lòng tải lại trong Cài đặt AI.`,
      );
    }

    if (preset?.isVision && preset.mmprojFileName) {
      const mmprojInfo = await FileSystem.getInfoAsync(
        `${dir}${preset.mmprojFileName}`,
      );
      if (!mmprojInfo.exists) {
        throw new Error(
          `Thiếu file multimodal projector (${preset.mmprojFileName}). Vui lòng tải lại model Vision trong Cài đặt AI.`,
        );
      }
    }

    if (this.activeContext) {
      await this.activeContext.release().catch(() => {});
      this.activeContext = null;
      this.activeModelFile = null;
    }

    let initLlamaFn: typeof import("llama.rn").initLlama;
    try {
      const llamaMod = await import("llama.rn");
      initLlamaFn = llamaMod.initLlama;
    } catch {
      throw new Error(
        "Native module llama.rn chưa được build vào ứng dụng. Hãy chạy lại pnpm android để build bản native.",
      );
    }

    const context = await initLlamaFn({
      model: modelPath,
      use_mlock: false,
      n_ctx: preset?.isVision ? 4096 : 2048,
      n_threads: 6,
      n_gpu_layers: 0,
      ctx_shift: preset?.isVision ? false : true,
    });

    if (preset?.isVision && preset.mmprojFileName) {
      const ok = await context.initMultimodal({
        path: `${dir}${preset.mmprojFileName}`,
        use_gpu: false,
        image_max_tokens: 512,
      });
      if (!ok) {
        await context.release().catch(() => {});
        throw new Error("Không thể khởi tạo Vision multimodal cho mô hình này.");
      }
    }

    this.activeContext = context;
    this.activeModelFile = fileName;
    return context;
  }

  static async stopCompletion(): Promise<void> {
    if (this.activeContext) {
      await this.activeContext.stopCompletion().catch(() => {});
    }
  }

  private static async runExclusiveCompletion<T>(
    task: () => Promise<T>,
  ): Promise<T> {
    if (this.activeCompletionPromise) {
      await this.stopCompletion();
      await this.activeCompletionPromise.catch(() => {});
    }
    const promise = task();
    this.activeCompletionPromise = promise;
    try {
      return await promise;
    } finally {
      if (this.activeCompletionPromise === promise) {
        this.activeCompletionPromise = null;
      }
    }
  }

  static async generateCompletion(
    modelKey: string,
    messages: ChatMessageInput[],
    options?: { maxTokens?: number; temperature?: number },
  ): Promise<{ text: string; totalTokens: number }> {
    return this.runExclusiveCompletion(async () => {
      const context = await this.ensureContext(modelKey);
      const result = await context.completion({
        messages,
        n_predict: options?.maxTokens ?? 512,
        temperature: options?.temperature ?? 0.3,
        stop: ["<|im_end|>", "<|eot_id|>", "<end_of_turn>", "</s>"],
      });

      const promptTokens = result.timings?.prompt_n || 0;
      const predictedTokens = result.timings?.predicted_n || 0;

      return {
        text: (result.text || result.content || "").trim(),
        totalTokens: promptTokens + predictedTokens,
      };
    });
  }

  static async generateVisionCompletion(
    modelKey: string,
    prompt: string,
    imageUris: string[],
    options?: { maxTokens?: number; temperature?: number },
  ): Promise<{ text: string; totalTokens: number }> {
    return this.runExclusiveCompletion(async () => {
      const context = await this.ensureContext(modelKey);
      const isEnabled = await context.isMultimodalEnabled().catch(() => false);
      if (!isEnabled) {
        throw new Error(
          "Mô hình local đang chọn không hỗ trợ đọc ảnh (cần mô hình Vision GGUF).",
        );
      }

      const contentParts: any[] = [
        ...imageUris.map((uri) => ({
          type: "image_url",
          image_url: { url: uri },
        })),
        { type: "text", text: prompt },
      ];

      const result = await context.completion({
        messages: [{ role: "user", content: contentParts }],
        n_predict: options?.maxTokens ?? 512,
        temperature: options?.temperature ?? 0.1,
        stop: ["<|im_end|>", "<|eot_id|>", "<end_of_turn>", "</s>"],
      });

      const promptTokens = result.timings?.prompt_n || 0;
      const predictedTokens = result.timings?.predicted_n || 0;

      return {
        text: (result.text || result.content || "").trim(),
        totalTokens: promptTokens + predictedTokens,
      };
    });
  }
}

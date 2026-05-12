import { db } from "@/lib/firebase";
import Constants from "expo-constants";
import {
  cacheDirectory,
  createDownloadResumable,
  getContentUriAsync,
} from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Linking from "expo-linking";
import * as Sharing from "expo-sharing";
import { doc, getDoc } from "firebase/firestore";
import i18next from "i18next";
import { Platform } from "react-native";

export interface UpdateConfig {
  hasUpdate: boolean;
  latestVersion: string;
  updateUrl: string;
  isForceUpdate: boolean;
  releaseNotes: string;
}

/**
 * Kiểm tra phiên bản mới từ Firestore
 */
export const checkForUpdates = async (): Promise<UpdateConfig | null> => {
  try {
    const configDoc = await getDoc(doc(db, "system", "config"));
    if (!configDoc.exists()) return null;

    const data = configDoc.data();
    const latestVersion = data.latest_version || "1.0.0";
    const currentVersion = Constants.expoConfig?.version || "1.0.0";

    // Lấy release notes theo ngôn ngữ hiện tại
    const lang = i18next.language || "vi";
    const releaseNotesMap = data.release_notes_map || {};
    const releaseNotes = releaseNotesMap[lang] || data.release_notes || "";

    // So sánh phiên bản (ví dụ: 1.1.0 > 1.0.0)
    if (isNewerVersion(latestVersion, currentVersion)) {
      return {
        hasUpdate: true,
        latestVersion,
        updateUrl: data.update_url || "",
        isForceUpdate: data.is_force_update || false,
        releaseNotes,
      };
    }

    return {
      hasUpdate: false,
      latestVersion,
      updateUrl: data.update_url || "",
      isForceUpdate: false,
      releaseNotes: "",
    };
  } catch (error) {
    console.error("Error checking for updates:", error);
    return null;
  }
};

/**
 * Tải và thực hiện cập nhật
 */
export const startUpdate = async (
  url: string,
  onProgress: (progress: number) => void,
) => {
  if (!url) return;

  const directUrl = url;
  console.log("Starting update from:", directUrl);
  if (Platform.OS === "ios") {
    // iOS không cho phép cài trực tiếp, mở App Store URL
    Linking.openURL(directUrl);
    return;
  }

  // Android: Tải file APK
  try {
    const filename = `Wally_v${Date.now()}.apk`;
    const fileUri = `${cacheDirectory}${filename}`;

    const downloadResumable = createDownloadResumable(
      directUrl,
      fileUri,
      {},
      (downloadProgress) => {
        const progress =
          downloadProgress.totalBytesWritten /
          downloadProgress.totalBytesExpectedToWrite;
        onProgress(progress);
      },
    );

    const result = await downloadResumable.downloadAsync();

    if (result) {
      // Mở file APK để cài đặt
      // Lưu ý: Cần expo-intent-launcher để thực hiện cài đặt mượt mà nhất trên Android
      // Nếu chưa cài thư viện đó, ta có thể dùng sharing như một fallback
      try {
        const cUri = await getContentUriAsync(result.uri);

        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: cUri,
          flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
          type: "application/vnd.android.package-archive",
        });
      } catch (e) {
        console.error("Intent launcher error:", e);
        // Fallback sang sharing nếu không có intent launcher
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(result.uri);
        } else {
          Linking.openURL(url);
        }
      }
    }
  } catch (error) {
    console.error("Download error:", error);
    // Cuối cùng nếu lỗi thì mở link trình duyệt
    Linking.openURL(directUrl);
  }
};

/**
 * Hàm so sánh version đơn giản (x.y.z)
 */
function isNewerVersion(latest: string, current: string): boolean {
  const latestParts = latest.split(".").map(Number);
  const currentParts = current.split(".").map(Number);

  for (let i = 0; i < 3; i++) {
    const l = latestParts[i] || 0;
    const c = currentParts[i] || 0;
    if (l > c) return true;
    if (l < c) return false;
  }
  return false;
}

import { db } from "@/lib/firebase";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import * as Linking from "expo-linking";
import { doc, getDoc } from "firebase/firestore";
import i18next, { t } from "i18next";
import { Alert, Platform } from "react-native";

export interface UpdateConfig {
  hasUpdate: boolean;
  latestVersion: string;
  updateUrl: string;
  isForceUpdate: boolean;
  releaseNotes: string;
}

export type UpdateStatus = "downloading" | "installing";

const FLAG_GRANT_READ_URI_PERMISSION = 1;
const FLAG_ACTIVITY_NEW_TASK = 268435456;

/**
 * Kiểm tra phiên bản mới từ Firestore
 */
export const checkForUpdates = async (): Promise<UpdateConfig | null> => {
  try {
    const configDoc = await getDoc(doc(db, "system", "config"));
    if (!configDoc.exists()) return null;

    const data = configDoc.data();
    const latestVersion = String(data.latest_version || "1.0.0").trim();
    const currentVersion = String(
      Constants.expoConfig?.version || Constants.nativeAppVersion || "1.0.0",
    ).trim();

    // Lấy release notes theo ngôn ngữ hiện tại
    const lang = i18next.language || "vi";
    const releaseNotesMap = data.release_notes_map || {};
    const releaseNotes = releaseNotesMap[lang] || data.release_notes || "";

    if (isNewerVersion(latestVersion, currentVersion)) {
      return {
        hasUpdate: true,
        latestVersion,
        updateUrl: data.update_url || "",
        isForceUpdate: Boolean(data.is_force_update),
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
 * Mở URL cập nhật trong trình duyệt (fallback)
 */
const openUpdateInBrowser = async (url: string) => {
  const supported = await Linking.canOpenURL(url);
  if (supported) {
    await Linking.openURL(url);
  } else {
    Alert.alert(
      t("common.error", "Lỗi"),
      t("updates.error_open_url", "Không thể mở đường dẫn cập nhật."),
    );
  }
};

/**
 * Tải bản cập nhật trực tiếp trong ứng dụng (Android APK) và mở trình cài đặt.
 * Nếu không phải file APK trực tiếp hoặc trên nền tảng khác, mở trình duyệt.
 */
export const startUpdate = async (
  url: string,
  onProgress: (progress: number) => void,
  onStatusChange?: (status: UpdateStatus) => void,
): Promise<void> => {
  if (!url) {
    Alert.alert(
      t("common.error", "Lỗi"),
      t("updates.error_no_url", "Không tìm thấy đường dẫn cập nhật."),
    );
    return;
  }

  // Trên Android hỗ trợ tải APK trực tiếp và mở trình cài đặt gói
  if (Platform.OS === "android") {
    const fileUri = `${FileSystem.cacheDirectory}wally-update.apk`;

    try {
      onStatusChange?.("downloading");
      onProgress(0);

      // Xóa file cũ nếu tồn tại để tránh xung đột
      const existingInfo = await FileSystem.getInfoAsync(fileUri);
      if (existingInfo.exists) {
        await FileSystem.deleteAsync(fileUri, { idempotent: true });
      }

      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        fileUri,
        {},
        (downloadProgress) => {
          const expected = downloadProgress.totalBytesExpectedToWrite;
          if (expected > 0) {
            const ratio = Math.min(
              1,
              Math.max(0, downloadProgress.totalBytesWritten / expected),
            );
            onProgress(ratio);
          }
        },
      );

      const result = await downloadResumable.downloadAsync();
      if (!result || result.status < 200 || result.status >= 300) {
        await FileSystem.deleteAsync(fileUri, { idempotent: true });
        await openUpdateInBrowser(url);
        return;
      }

      // Nếu URL trả về trang HTML (ví dụ trang GitHub Release thay vì link tải APK trực tiếp)
      const contentType =
        result.headers?.["content-type"] ||
        result.headers?.["Content-Type"] ||
        "";
      if (contentType.toLowerCase().includes("text/html")) {
        await FileSystem.deleteAsync(fileUri, { idempotent: true });
        await openUpdateInBrowser(url);
        return;
      }

      onProgress(1);
      onStatusChange?.("installing");

      const contentUri = await FileSystem.getContentUriAsync(result.uri);
      await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
        data: contentUri,
        flags: FLAG_GRANT_READ_URI_PERMISSION | FLAG_ACTIVITY_NEW_TASK,
        type: "application/vnd.android.package-archive",
      });
      return;
    } catch (error) {
      console.error("In-app update failed, falling back to browser:", error);
      await FileSystem.deleteAsync(fileUri, { idempotent: true }).catch(
        () => {},
      );
      try {
        await openUpdateInBrowser(url);
      } catch (browserError) {
        console.error("Error opening update URL:", browserError);
        Alert.alert(
          t("common.error", "Lỗi"),
          t(
            "updates.error_download",
            "Đã xảy ra lỗi khi tải bản cập nhật.",
          ),
        );
      }
      return;
    }
  }

  // iOS / Web: mở trình duyệt hoặc App Store link
  try {
    await openUpdateInBrowser(url);
  } catch (error) {
    console.error("Error opening update URL:", error);
    Alert.alert(
      t("common.error", "Lỗi"),
      t(
        "updates.error_download",
        "Đã xảy ra lỗi khi mở đường dẫn cập nhật.",
      ),
    );
  }
};

/**
 * Chuẩn hóa chuỗi phiên bản (ví dụ "v2.2.1-beta" -> [2, 2, 1])
 */
function parseVersionParts(version: string): number[] {
  const cleaned = version.replace(/^v/i, "").split("-")[0];
  return cleaned.split(".").map((part) => parseInt(part, 10) || 0);
}

/**
 * Hàm so sánh version (x.y.z)
 */
function isNewerVersion(latest: string, current: string): boolean {
  const latestParts = parseVersionParts(latest);
  const currentParts = parseVersionParts(current);
  const length = Math.max(latestParts.length, currentParts.length);

  for (let i = 0; i < length; i++) {
    const l = latestParts[i] || 0;
    const c = currentParts[i] || 0;
    if (l > c) return true;
    if (l < c) return false;
  }
  return false;
}

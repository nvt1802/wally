import { db } from "@/lib/firebase";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { doc, getDoc } from "firebase/firestore";
import i18next from "i18next";
import { Alert } from "react-native";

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
 * Tải và thực hiện cập nhật (Mở trình duyệt để tải thủ công)
 */
export const startUpdate = async (
  url: string,
  onProgress: (progress: number) => void,
) => {
  if (!url) {
    Alert.alert("Lỗi", "Không tìm thấy đường dẫn cập nhật.");
    return;
  }

  try {
    // Mở link trực tiếp trong trình duyệt để người dùng tải về
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Lỗi", "Không thể mở đường dẫn này.");
    }
  } catch (error) {
    console.error("Error opening update URL:", error);
    Alert.alert("Lỗi", "Đã xảy ra lỗi khi mở trình duyệt.");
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

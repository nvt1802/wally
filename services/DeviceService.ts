import { auth, db } from "@/lib/firebase";
import * as Device from "expo-device";
import { Platform } from "react-native";
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  serverTimestamp,
  orderBy,
  limit,
} from "firebase/firestore";

export interface DeviceInfo {
  id: string;
  name: string;
  model: string;
  os: string;
  lastActive: any;
  isCurrent?: boolean;
}

export class DeviceService {
  static async registerCurrentDevice() {
    const user = auth.currentUser;
    if (!user) return;

    // Use a unique ID for the device. 
    // Since expo-device doesn't provide a persistent unique ID easily on all platforms,
    // we can use a combination of device info or generate one and store it in AsyncStorage.
    // For simplicity, we'll use device name + model as an ID if possible, 
    // but better would be a generated UUID stored in SecureStore.
    
    // Let's use a simple ID for now: 
    const deviceId = `${Device.deviceName || 'Unknown'}-${Device.modelName || 'Device'}-${Platform.OS}`;
    
    const deviceRef = doc(db, `users/${user.uid}/devices`, deviceId);
    
    await setDoc(deviceRef, {
      name: Device.deviceName || "Thiết bị không xác định",
      model: Device.modelName || Device.modelId || "Unknown Model",
      os: `${Platform.OS} ${Device.osVersion}`,
      lastActive: serverTimestamp(),
      platform: Platform.OS,
    }, { merge: true });
  }

  static async getLoggedDevices(): Promise<DeviceInfo[]> {
    const user = auth.currentUser;
    if (!user) return [];

    const currentDeviceId = `${Device.deviceName || 'Unknown'}-${Device.modelName || 'Device'}-${Platform.OS}`;
    const devicesRef = collection(db, `users/${user.uid}/devices`);
    const q = query(devicesRef, orderBy("lastActive", "desc"), limit(10));
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        model: data.model,
        os: data.os,
        lastActive: data.lastActive?.toDate() || new Date(),
        isCurrent: doc.id === currentDeviceId,
      };
    });
  }
}

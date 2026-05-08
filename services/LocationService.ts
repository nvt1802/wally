import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import * as TaskManager from "expo-task-manager";

// const LOCATION_TASK_NAME = "background-location-task";
const GEOFENCING_TASK_NAME = "background-geofencing-task";

export const LocationService = {
  /**
   * Request necessary permissions for location and notifications
   */
  requestPermissions: async () => {
    const { status: foregroundStatus } =
      await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== "granted") {
      console.warn("Foreground location permission denied");
      return false;
    }

    // Background permission is required for geofencing
    const { status: backgroundStatus } =
      await Location.requestBackgroundPermissionsAsync();

    if (backgroundStatus !== "granted") {
      console.warn("Background location permission denied");
      // On Android, background permission must often be granted manually in settings
      // if the request is not handled by the system dialog correctly.
    }

    const { status: notificationStatus } =
      await Notifications.requestPermissionsAsync();
    if (notificationStatus !== "granted") {
      console.warn("Notification permission denied");
    }

    return foregroundStatus === "granted" && backgroundStatus === "granted";
  },

  /**
   * Get current location coordinates
   */
  getCurrentLocation: async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return location.coords;
    } catch (error) {
      console.error("Failed to get current location:", error);
      return null;
    }
  },

  /**
   * Start monitoring geofences
   */
  startGeofencing: async (regions?: Location.LocationRegion[]) => {
    try {
      // If no regions provided, fetch from DB
      let geofences = regions;
      if (!geofences || geofences.length === 0) {
        geofences = await LocationService.getCustomGeofences();
      }

      const isRegistered =
        await TaskManager.isTaskRegisteredAsync(GEOFENCING_TASK_NAME);

      // If still no regions, stop geofencing if it was running and return
      if (!geofences || geofences.length === 0) {
        if (isRegistered) {
          await Location.stopGeofencingAsync(GEOFENCING_TASK_NAME);
          console.log("Geofencing stopped because no regions are defined");
        }
        return;
      }

      if (isRegistered) {
        await Location.stopGeofencingAsync(GEOFENCING_TASK_NAME);
      }

      await Location.startGeofencingAsync(GEOFENCING_TASK_NAME, geofences);
      console.log("Geofencing started for", geofences.length, "regions");
    } catch (error) {
      console.error("Failed to start geofencing:", error);
    }
  },

  /**
   * Stop all geofencing tasks
   */
  stopGeofencing: async () => {
    try {
      const isRegistered =
        await TaskManager.isTaskRegisteredAsync(GEOFENCING_TASK_NAME);
      if (isRegistered) {
        await Location.stopGeofencingAsync(GEOFENCING_TASK_NAME);
        console.log("Geofencing stopped");
      }
    } catch (error) {
      console.error("Failed to stop geofencing:", error);
    }
  },

  /**
   * Register the background tasks (Should be called at the root of the app)
   */
  registerTasks: () => {
    if (TaskManager.isTaskDefined(GEOFENCING_TASK_NAME)) return;

    TaskManager.defineTask(
      GEOFENCING_TASK_NAME,
      async ({ data: { eventType, region }, error }: any) => {
        if (error) {
          console.error("Geofencing task error:", error);
          return;
        }

        if (eventType === Location.GeofencingEventType.Enter) {
          console.log("Entered region:", region.identifier);
        } else if (eventType === Location.GeofencingEventType.Exit) {
          console.log("Exited region:", region.identifier);

          // Trigger a notification when the user leaves a shopping area
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Wally: Bạn vừa rời khỏi khu vực mua sắm? 🛍️",
              body: "Đừng quên ghi lại các khoản chi tiêu vừa rồi để quản lý tài chính tốt hơn nhé!",
              data: { screen: "add" },
              sound: true,
              priority: Notifications.AndroidNotificationPriority.HIGH,
            },
            trigger: null, // Send immediately
          });
        }
      },
    );
  },

  /**
   * Add a custom geofence to the database
   */
  addGeofence: async (name: string, latitude: number, longitude: number) => {
    try {
      const { getDb } = await import("@/db/client");
      const { auth } = await import("@/lib/firebase");
      const db = await getDb();
      const user = auth.currentUser;
      const id = Math.random().toString(36).substring(7);
      const now = new Date().toISOString();

      await db.runAsync(
        "INSERT INTO geofences (id, name, latitude, longitude, radius, created_at, updated_at, owner_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [id, name, latitude, longitude, 200, now, now, user?.uid || null],
      );
      return true;
    } catch (error) {
      console.error("Failed to add geofence:", error);
      return false;
    }
  },

  /**
   * Get all custom geofences for the current user
   */
  getCustomGeofences: async () => {
    try {
      const { getDb } = await import("@/db/client");
      const { auth } = await import("@/lib/firebase");
      const db = await getDb();
      const user = auth.currentUser;

      const results = await db.getAllAsync<any>(
        "SELECT * FROM geofences WHERE (owner_id = ? OR owner_id IS NULL) AND (is_deleted = 0 OR is_deleted IS NULL)",
        [user?.uid || null],
      );

      return results.map((r: any) => ({
        identifier: r.id,
        latitude: r.latitude,
        longitude: r.longitude,
        radius: r.radius || 200,
        notifyOnEnter: true,
        notifyOnExit: true,
      }));
    } catch (error) {
      console.error("Failed to get geofences:", error);
      return [];
    }
  },

  /**
   * Delete a geofence
   */
  removeGeofence: async (id: string) => {
    try {
      const { getDb } = await import("@/db/client");
      const db = await getDb();
      const now = new Date().toISOString();
      await db.runAsync(
        "UPDATE geofences SET is_deleted = 1, updated_at = ?, synced_at = NULL WHERE id = ?",
        [now, id],
      );
      return true;
    } catch (error) {
      console.error("Failed to remove geofence:", error);
      return false;
    }
  },

  /**
   * Update geofence name
   */
  updateGeofenceName: async (id: string, newName: string) => {
    try {
      const { getDb } = await import("@/db/client");
      const db = await getDb();
      const now = new Date().toISOString();
      await db.runAsync(
        "UPDATE geofences SET name = ?, updated_at = ?, synced_at = NULL WHERE id = ?",
        [newName, now, id],
      );
      return true;
    } catch (error) {
      console.error("Failed to update geofence name:", error);
      return false;
    }
  },

  /**
   * Get all geofences with full details for management UI
   */
  getGeofencesList: async () => {
    try {
      const { getDb } = await import("@/db/client");
      const { auth } = await import("@/lib/firebase");
      const db = await getDb();
      const user = auth.currentUser;

      return await db.getAllAsync<any>(
        "SELECT * FROM geofences WHERE (owner_id = ? OR owner_id IS NULL) AND (is_deleted = 0 OR is_deleted IS NULL) ORDER BY created_at DESC",
        [user?.uid || null],
      );
    } catch (error) {
      console.error("Failed to get geofences list:", error);
      return [];
    }
  },
};

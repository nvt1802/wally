import { getDb } from "@/db/client";
import { auth } from "@/lib/firebase";
import { useAchievementStore } from "@/store/useAchievementStore";
import { format } from "date-fns";
import { SyncService } from "./SyncService";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon_name: string;
  criteria_type: string;
  criteria_value: number;
  is_unlocked: boolean;
  unlocked_at?: string;
  progress: number;
  xp_reward: number;
}

export interface UserProgress {
  level: number;
  experience: number;
  checkin_streak: number;
  last_checkin_date?: string;
  unlocked_rewards?: string[];
}

const XP_FOR_NEXT_LEVEL = (level: number) => level * 100;

export const calculateTransactionXP = (amount: number) => {
  const baseXP = 10;
  const bonusXP = Math.floor(Math.abs(amount) / 10000); // 1 XP for every 10k
  return baseXP + bonusXP;
};

export const AchievementService = {
  /**
   * Khởi tạo danh sách thành tựu mặc định và tiến trình người dùng
   */
  initDefaultAchievements: async (uid?: string) => {
    const currentUid = uid || auth.currentUser?.uid;
    if (!currentUid) return;

    const db = await getDb();
    const achievements = [
      {
        id: "first_transaction",
        title: "Giao dịch đầu tiên",
        description: "Ghi chép giao dịch tài chính đầu tiên của bạn",
        criteria_value: 1,
        criteria_type: "count_transactions",
        xp_reward: 50,
        icon_name: "zap",
      },
      {
        id: "saver_novice",
        title: "Người tiết kiệm tập sự",
        description: "Tiết kiệm được 1,000,000đ đầu tiên",
        criteria_value: 1000000,
        criteria_type: "total_savings",
        xp_reward: 100,
        icon_name: "trophy",
      },
      {
        id: "streak_7",
        title: "Kỷ luật thép",
        description: "Ghi chép liên tục trong 7 ngày",
        criteria_value: 7,
        criteria_type: "checkin_streak",
        xp_reward: 200,
        icon_name: "zap",
      },
      {
        id: "goal_setter",
        title: "Nhà hoạch định",
        description: "Thiết lập mục tiêu tài chính đầu tiên",
        criteria_value: 1,
        criteria_type: "count_goals",
        xp_reward: 80,
        icon_name: "play",
      },
      {
        id: "expense_master",
        title: "Bậc thầy ghi chép",
        description: "Đạt mốc 50 giao dịch được ghi lại",
        criteria_value: 50,
        criteria_type: "count_transactions",
        xp_reward: 300,
        icon_name: "trophy",
      },
      {
        id: "millionaire",
        title: "Triệu phú Wally",
        description: "Số dư tài khoản đạt trên 10,000,000đ",
        criteria_value: 10000000,
        criteria_type: "total_balance",
        xp_reward: 500,
        icon_name: "award",
      },
      {
        id: "streak_30",
        title: "Thói quen bền bỉ",
        description: "Duy trì ghi chép liên tục trong 30 ngày",
        criteria_value: 30,
        criteria_type: "checkin_streak",
        xp_reward: 1000,
        icon_name: "zap",
      },
    ];

    const now = new Date().toISOString();

    // 1. Khởi tạo thành tựu cho từng User
    for (const ach of achievements) {
      const compositeId = `${ach.id}@@${currentUid}`;
      try {
        await db.runAsync(
          `INSERT OR IGNORE INTO achievements (id, title, description, criteria_value, criteria_type, xp_reward, icon_name, is_unlocked, created_at, updated_at, synced_at, owner_id) 
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
          [
            compositeId,
            ach.title,
            ach.description,
            ach.criteria_value,
            ach.criteria_type,
            ach.xp_reward,
            ach.icon_name,
            now,
            now,
            now, // Mark as synced to prevent overwriting cloud with defaults
            currentUid,
          ],
        );
      } catch (e) {
        console.error(`Failed to init achievement ${ach.id}:`, e);
      }
    }

    // 2. Khởi tạo User Progress theo UID nếu chưa có
    const existingProgress = await db.getFirstAsync<any>(
      "SELECT id FROM user_progress WHERE id = ?",
      [currentUid],
    );

    if (!existingProgress) {
      await db.runAsync(
        `INSERT OR IGNORE INTO user_progress (id, level, experience, checkin_streak, updated_at, synced_at, owner_id)
         VALUES (?, 1, 0, 0, ?, ?, ?)`,
        [currentUid, now, now, currentUid],
      );
    }

    // 3. Migration criteria_type cũ sang mới cho các record đã tồn tại
    const typeMigrations = [
      { old: "transaction_count", new: "count_transactions" },
      { old: "savings_total", new: "total_savings" },
      { old: "daily_streak", new: "checkin_streak" },
      { old: "goal_count", new: "count_goals" },
    ];

    for (const m of typeMigrations) {
      await db.runAsync(
        "UPDATE achievements SET criteria_type = ?, updated_at = ? WHERE criteria_type = ? AND owner_id = ?",
        [m.new, now, m.old, currentUid],
      );
    }
  },

  getAchievements: async (): Promise<Achievement[]> => {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];

    const db = await getDb();
    let rows = await db.getAllAsync<any>(
      "SELECT * FROM achievements WHERE owner_id = ? ORDER BY is_unlocked DESC, created_at ASC",
      [uid],
    );

    // Auto-init if empty to handle existing users or new login
    if (rows.length === 0) {
      await AchievementService.initDefaultAchievements(uid);
      rows = await db.getAllAsync<any>(
        "SELECT * FROM achievements WHERE owner_id = ? ORDER BY is_unlocked DESC, created_at ASC",
        [uid],
      );
    }

    return rows.map((r) => ({
      ...r,
      is_unlocked: r.is_unlocked === 1,
    }));
  },

  /**
   * Lấy thông tin tiến trình người dùng
   */
  getUserProgress: async (): Promise<UserProgress> => {
    const uid = auth.currentUser?.uid;
    if (!uid) return { level: 1, experience: 0, checkin_streak: 0 };

    const db = await getDb();
    const row = await db.getFirstAsync<any>(
      "SELECT * FROM user_progress WHERE id = ?",
      [uid],
    );

    const checkAndSyncRewards = async (
      userLevel: number,
      unlockedJson: string,
    ) => {
      let unlocked: string[] = [];
      try {
        unlocked = JSON.parse(unlockedJson || "[]");
      } catch {
        unlocked = [];
      }

      const { LEVEL_REWARDS } = await import("@/constants/rewards");
      let updated = false;
      for (const r of LEVEL_REWARDS) {
        if (userLevel >= r.level && !unlocked.includes(r.id)) {
          unlocked.push(r.id);
          updated = true;
        }
      }

      if (updated) {
        await db.runAsync(
          "UPDATE user_progress SET unlocked_rewards = ? WHERE id = ?",
          [JSON.stringify(unlocked), uid],
        );
      }
      return unlocked;
    };

    if (!row) {
      // Thử tạo mới nếu chưa có
      await AchievementService.initDefaultAchievements(uid);
      const newRow = await db.getFirstAsync<any>(
        "SELECT * FROM user_progress WHERE id = ?",
        [uid],
      );
      if (!newRow) return { level: 1, experience: 0, checkin_streak: 0 };

      const unlocked = await checkAndSyncRewards(
        newRow.level,
        newRow.unlocked_rewards,
      );
      return {
        level: newRow.level,
        experience: newRow.experience,
        checkin_streak: newRow.checkin_streak,
        last_checkin_date: newRow.last_checkin_date,
        unlocked_rewards: unlocked,
      };
    }

    const unlocked = await checkAndSyncRewards(row.level, row.unlocked_rewards);
    return {
      level: row.level,
      experience: row.experience,
      checkin_streak: row.checkin_streak,
      last_checkin_date: row.last_checkin_date,
      unlocked_rewards: unlocked,
    };
  },

  /**
   * Cập nhật tiến trình cho một loại điều kiện
   */
  updateProgress: async (type: string, value: number) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const db = await getDb();
    const now = new Date().toISOString();

    // Tìm các thành tựu chưa mở khóa của user hiện tại
    const pending = await db.getAllAsync<any>(
      "SELECT * FROM achievements WHERE criteria_type = ? AND is_unlocked = 0 AND owner_id = ?",
      [type, uid],
    );

    for (const ach of pending) {
      let newProgress = (ach.progress || 0) + value;
      const isUnlocking = newProgress >= ach.criteria_value;

      await db.runAsync(
        "UPDATE achievements SET progress = ?, is_unlocked = ?, unlocked_at = ?, updated_at = ? WHERE id = ?",
        [
          isUnlocking ? ach.criteria_value : newProgress,
          isUnlocking ? 1 : 0,
          isUnlocking ? now : null,
          now,
          ach.id,
        ],
      );

      if (isUnlocking) {
        await AchievementService.addExperience(ach.xp_reward);
      }
    }

    // Refresh reactive store & Sync to cloud
    useAchievementStore.getState().fetchData().catch(console.error);
    SyncService.sync().catch(console.error);
  },

  /**
   * Thêm XP cho người dùng và xử lý lên cấp
   */
  addExperience: async (amount: number) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const db = await getDb();
    const progress = await AchievementService.getUserProgress();

    let newExp = progress.experience + amount;
    let newLevel = progress.level;

    while (newExp >= XP_FOR_NEXT_LEVEL(newLevel)) {
      newExp -= XP_FOR_NEXT_LEVEL(newLevel);
      newLevel += 1;

      // Check for rewards at this new level
      const { LEVEL_REWARDS } = await import("@/constants/rewards");
      const reward = LEVEL_REWARDS.find((r) => r.level === newLevel);

      if (reward) {
        // Get existing unlocked rewards
        const currentProgress = await db.getFirstAsync<any>(
          "SELECT unlocked_rewards FROM user_progress WHERE id = ?",
          [uid],
        );
        let unlocked = [];
        try {
          unlocked = JSON.parse(currentProgress?.unlocked_rewards || "[]");
        } catch (e) {
          unlocked = [];
        }

        // Add new reward if not already there
        if (!unlocked.includes(reward.id)) {
          unlocked.push(reward.id);
          await db.runAsync(
            "UPDATE user_progress SET unlocked_rewards = ? WHERE id = ?",
            [JSON.stringify(unlocked), uid],
          );
          console.log(`Unlocked reward: ${reward.name} for level ${newLevel}`);
        }
      }

      // Notify user of level up with reward if any
      useAchievementStore.getState().showLevelUp(newLevel, reward);
    }

    await db.runAsync(
      `UPDATE user_progress SET level = ?, experience = ?, updated_at = ? WHERE id = ?`,
      [newLevel, newExp, new Date().toISOString(), uid],
    );

    // Update store directly for immediate UI response
    useAchievementStore.setState((state) => ({
      progress: {
        ...state.progress!,
        level: newLevel,
        experience: newExp,
      },
    }));

    // Refresh reactive store & Sync to cloud
    await useAchievementStore.getState().fetchData();
    SyncService.sync().catch(console.error);
  },

  /**
   * Xử lý điểm danh hàng ngày và streak
   */
  handleDailyCheckin: async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const db = await getDb();
    const progress = await AchievementService.getUserProgress();
    const today = format(new Date(), "yyyy-MM-dd");

    if (progress.last_checkin_date === today) return; // Đã checkin hôm nay

    let newStreak = 1;
    const yesterday = format(new Date(Date.now() - 86400000), "yyyy-MM-dd");

    if (progress.last_checkin_date === yesterday) {
      newStreak = progress.checkin_streak + 1;
    }

    await db.runAsync(
      `UPDATE user_progress SET checkin_streak = ?, last_checkin_date = ?, updated_at = ? WHERE id = ?`,
      [newStreak, today, new Date().toISOString(), uid],
    );

    await AchievementService.updateProgress("checkin_streak", newStreak);
    await AchievementService.addExperience(10); // Reward for maintaining habit

    // Refresh reactive store & Sync to cloud
    useAchievementStore.getState().fetchData().catch(console.error);
    SyncService.sync().catch(console.error);
  },
};

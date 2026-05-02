import * as Crypto from "expo-crypto";
import { create } from "zustand";
import { getDb } from "../db/client";
import { SyncService } from "../services/SyncService";
import { Category } from "../types";

interface CategoryState {
  categories: Category[];
  isLoading: boolean;
  fetchCategories: () => Promise<void>;
  addCategory: (
    category: Omit<Category, "id" | "createdAt" | "isDefault">,
  ) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  getCategoryById: (id: string) => Category | undefined;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  isLoading: false,

  fetchCategories: async () => {
    set({ isLoading: true });
    try {
      const db = await getDb();
      const result = await db.getAllAsync<any>(
        "SELECT * FROM categories WHERE is_deleted = 0 ORDER BY name ASC",
      );

      const mappedCategories = result.map((cat) => ({
        id: cat.id,
        name: cat.name,
        type: cat.type,
        icon: cat.icon,
        color: cat.color,
        isDefault: Boolean(cat.is_default),
        createdAt: cat.created_at || cat.createdAt,
      }));

      set({ categories: mappedCategories });
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      set({ isLoading: false });
    }
  },

  addCategory: async (categoryData) => {
    try {
      const db = await getDb();
      const id = Crypto.randomUUID();
      const now = new Date().toISOString();

      await db.runAsync(
        "INSERT INTO categories (id, name, type, icon, color, is_default, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [
          id,
          categoryData.name,
          categoryData.type,
          categoryData.icon,
          categoryData.color,
          0,
          now,
          now,
        ],
      );

      await get().fetchCategories();
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Failed to add category:", error);
      throw error;
    }
  },

  updateCategory: async (id, updates) => {
    try {
      const db = await getDb();

      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(updates).forEach(([key, value]) => {
        if (key === "id" || key === "createdAt" || key === "isDefault") return;

        // Map camelCase to snake_case if necessary (currently only is_default but we don't update that here)
        fields.push(`${key} = ?`);
        values.push(value);
      });

      if (fields.length === 0) return;

      await db.runAsync(
        `UPDATE categories SET ${fields.join(", ")}, updated_at = ? WHERE id = ?`,
        [...values, new Date().toISOString(), id],
      );

      await get().fetchCategories();
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Failed to update category:", error);
      throw error;
    }
  },

  deleteCategory: async (id) => {
    try {
      const db = await getDb();

      // Check if it's a default category
      const category = get().categories.find((c) => c.id === id);
      if (category?.isDefault) {
        throw new Error("Cannot delete default category");
      }

      await db.runAsync(
        "UPDATE categories SET is_deleted = 1, updated_at = ? WHERE id = ?",
        [new Date().toISOString(), id],
      );
      await get().fetchCategories();
      SyncService.sync().catch(console.error);
    } catch (error) {
      console.error("Failed to delete category:", error);
      throw error;
    }
  },

  getCategoryById: (id: string) => {
    return get().categories.find((c) => c.id === id);
  },
}));

import type { Category } from "../models/category";
import { supabase } from "../utils/supabase";
import type { CategoryRepository } from "./category-repository";

export class SupabaseCategoryRepository implements CategoryRepository {
  async getAll(userId: string): Promise<Category[]> {
    const { data, error } = await supabase
      .from("categories")
      .select("id, name")
      .eq("user_id", userId)
      .order("name");
    if (error) throw error;
    return (data ?? []) as Category[];
  }

  async create(userId: string, name: string): Promise<Category> {
    const { data, error } = await supabase
      .from("categories")
      .insert({ user_id: userId, name })
      .select("id, name")
      .single();
    if (error) throw error;
    return data as Category;
  }
}

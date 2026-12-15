import type { Category } from "../models/category";

export interface CategoryRepository {
  getAll(userId: string): Promise<Category[]>;
  create(userId: string, name: string): Promise<Category>;
}

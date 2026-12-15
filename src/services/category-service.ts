import type { Category } from "../models/category";
import { eventUpdater } from "../event-updater";
import type { AuthService } from "./auth-service";
import type { CategoryRepository } from "../repositories/category-repository";

export class CategoryService {
  private categories: Category[] = [];

  constructor(
    private readonly repository: CategoryRepository,
    private readonly auth: AuthService,
  ) {}

  getAll(): Category[] {
    return this.categories.map((category) => ({ ...category }));
  }

  async load(): Promise<void> {
    const userId = this.auth.requireUserId();
    let categories = await this.repository.getAll(userId);

    if (!categories.some((category) => category.name.toLocaleLowerCase() === "misc")) {
      try {
        await this.repository.create(userId, "Misc");
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
      }
      categories = await this.repository.getAll(userId);
    }

    this.categories = categories;
    eventUpdater.fire("categories-changed");
  }

  async add(name: string): Promise<Category> {
    const trimmedName = name.trim();
    if (!trimmedName) throw new Error("Enter a category name.");

    const alreadyExists = this.categories.some(
      (category) => category.name.toLocaleLowerCase() === trimmedName.toLocaleLowerCase(),
    );
    if (alreadyExists) throw new Error("A category with that name already exists.");

    let category: Category;
    try {
      category = await this.repository.create(this.auth.requireUserId(), trimmedName);
    } catch (error) {
      if (isUniqueViolation(error)) throw new Error("A category with that name already exists.");
      throw error;
    }
    this.categories = [...this.categories, category];
    eventUpdater.fire("categories-changed");
    return category;
  }

  clear() {
    this.categories = [];
    eventUpdater.fire("categories-changed");
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

import type { Category } from "../models/category";
import { eventUpdater } from "../event-updater";

export class CategoryService {
  private categories: Category[] = [{ id: "misc", name: "Misc" }];

  getAll(): Category[] {
    return [...this.categories];
  }

  add(name: string): Category {
    const trimmedName = name.trim();
    if (!trimmedName) throw new Error("Enter a category name.");

    const alreadyExists = this.categories.some(
      (category) => category.name.toLocaleLowerCase() === trimmedName.toLocaleLowerCase(),
    );
    if (alreadyExists) throw new Error("A category with that name already exists.");

    const category = { id: crypto.randomUUID(), name: trimmedName };
    this.categories = [...this.categories, category];
    eventUpdater.fire("categories-changed");
    return category;
  }
}

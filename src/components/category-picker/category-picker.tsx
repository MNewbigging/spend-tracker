import { useState } from "react";
import type { Category } from "../../models/category";
import { AddCategoryModal } from "../add-category-modal/add-category-modal";
import styles from "./category-picker.module.scss";

interface CategoryPickerProps {
  categories: Category[];
  onSelect: (categoryId: string) => void;
  onAddCategory: (name: string) => Promise<Category>;
  isSelecting: boolean;
}

export function CategoryPicker({ categories, onSelect, onAddCategory, isSelecting }: CategoryPickerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className={styles.categoryPanel}>
      <p className={styles.categoryPrompt}>Where should this go?</p>
      <p className={styles.categoryHint}>Choose a category to move to the next transaction.</p>
      <div className={styles.categoryGrid}>
        {categories.map((category, index) => (
          <button className={`${styles.categoryButton} ${styles[`tone${index % 6}`]}`} key={category.id} onClick={() => onSelect(category.id)} disabled={isSelecting}>
            <span className={styles.categorySymbol} aria-hidden="true">{category.name === "Misc" ? "＋" : category.name.slice(0, 1).toUpperCase()}</span>
            <span>{category.name}</span><span className={styles.categoryArrow} aria-hidden="true">↗</span>
          </button>
        ))}
        <button className={`${styles.categoryButton} ${styles.addCategory}`} onClick={() => setIsModalOpen(true)} disabled={isSelecting}>
          <span className={`${styles.categorySymbol} ${styles.addSymbol}`} aria-hidden="true">+</span><span>Add category</span>
        </button>
      </div>
      {isModalOpen && <AddCategoryModal onClose={() => setIsModalOpen(false)} onCreate={onAddCategory} />}
    </div>
  );
}

import type { Category } from "../../models/category";
import type { Transaction } from "../../models/transaction";
import { CategoryPicker } from "../category-picker/category-picker";
import { TransactionCard } from "../transaction-card/transaction-card";
import styles from "./transaction-categorisation.module.scss";

interface TransactionCategorisationProps {
  categories: Category[];
  transaction: Transaction;
  current: number;
  total: number;
  onCategorise: (categoryId: string) => void;
  onAddCategory: (name: string) => Category;
}

export function TransactionCategorisation({ categories, transaction, current, total, onCategorise, onAddCategory }: TransactionCategorisationProps) {
  const percentComplete = total > 0 ? ((current - 1) / total) * 100 : 0;

  return (
    <section className={styles.reviewSection}>
      <div className={styles.sectionHeading}>
        <div><p className={styles.eyebrow}>IMPORT REVIEW</p><h2>Choose a category</h2></div>
        <span className={styles.progressCount}>{current} <span>of</span> {total}</span>
      </div>
      <div className={styles.progressTrack} role="progressbar" aria-label="Transactions categorised" aria-valuemin={0} aria-valuemax={total} aria-valuenow={current - 1}>
        <span style={{ width: `${percentComplete}%` }} />
      </div>
      <div className={styles.reviewLayout}>
        <TransactionCard transaction={transaction} />
        <CategoryPicker categories={categories} onSelect={onCategorise} onAddCategory={onAddCategory} />
      </div>
    </section>
  );
}

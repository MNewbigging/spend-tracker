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
  onCategorise: (categoryId: string) => Promise<void>;
  onAddCategory: (name: string) => Promise<Category>;
  isUpdating: boolean;
  isCancellingImport: boolean;
  error: string;
  cancelError: string;
  onCancelImport: () => void;
}

export function TransactionCategorisation({ categories, transaction, current, total, onCategorise, onAddCategory, isUpdating, isCancellingImport, error, cancelError, onCancelImport }: TransactionCategorisationProps) {
  const percentComplete = total > 0 ? ((current - 1) / total) * 100 : 0;

  return (
    <section className={styles.reviewSection}>
      <div className={styles.sectionHeading}>
        <h2>Choose a category</h2>
        <span className={styles.progressCount}>{current} <span>of</span> {total}</span>
      </div>
      <div className={styles.progressTrack} role="progressbar" aria-label="Transactions categorised" aria-valuemin={0} aria-valuemax={total} aria-valuenow={current - 1}>
        <span style={{ width: `${percentComplete}%` }} />
      </div>
      <div className={styles.reviewLayout}>
        <TransactionCard transaction={transaction} />
        <CategoryPicker categories={categories} onSelect={(categoryId) => { void onCategorise(categoryId); }} onAddCategory={onAddCategory} isSelecting={isUpdating || isCancellingImport} />
      </div>
      {error && <p className={styles.errorMessage} role="alert">{error}</p>}
      {cancelError && <p className={styles.errorMessage} role="alert">{cancelError}</p>}
      <div className={styles.cancelImportActions}>
        <button type="button" className={styles.cancelImportButton} onClick={onCancelImport} disabled={isUpdating || isCancellingImport}>
          {isCancellingImport ? "Cancelling import…" : "Cancel this import"}
        </button>
        <span>This removes all transactions from this CSV, including ones already categorised.</span>
      </div>
    </section>
  );
}

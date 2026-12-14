import type { Category } from "../../models/category";
import type { Transaction } from "../../models/transaction";
import { TransactionTableRow } from "../transaction-table-row/transaction-table-row";
import styles from "./import-complete-table.module.scss";

interface ImportCompleteTableProps {
  transactions: Transaction[];
  categories: Category[];
}

export function ImportCompleteTable({ transactions, categories }: ImportCompleteTableProps) {
  return (
    <section className={styles.completeSection}>
      <div className={styles.completeBanner}>
        <span className={styles.completeCheck} aria-hidden="true">✓</span>
        <div><p className={styles.eyebrow}>IMPORT REVIEW COMPLETE</p><h2>Everything has a category</h2></div>
        <span className={styles.completeTotal}>{transactions.length} transactions</span>
      </div>
      <div className={styles.tableCard}>
        <div className={styles.tableHeading}>
          <div><h3>Transactions</h3><p>Your categorised activity from this import</p></div>
          <span className={styles.tablePeriod}>{transactions.length} rows</span>
        </div>
        <div className={styles.tableScroll}>
          <table>
            <thead><tr><th scope="col">DATE</th><th scope="col">DESCRIPTION</th><th scope="col">CATEGORY</th><th scope="col" className={styles.amountColumn}>AMOUNT</th></tr></thead>
            <tbody>
              {transactions.map((transaction) => {
                const categoryName = categories.find((category) => category.id === transaction.categoryId)?.name ?? "Misc";
                return <TransactionTableRow key={transaction.id} transaction={transaction} categoryName={categoryName} />;
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

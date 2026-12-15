import type { CategorySpending } from "../../services/history-service";
import { formatMoney } from "../../utils/formatting";
import styles from "./category-spending-table.module.scss";

export function CategorySpendingTable({ categories }: { categories: CategorySpending[] }) {
  return (
    <section className={styles.categoryCard}>
      <div className={styles.cardHeading}>
        <div><h2>Spending by category</h2><p>Money out during this period</p></div>
      </div>
      {categories.length ? (
        <div className={styles.tableScroll}>
          <table>
            <thead><tr><th scope="col">CATEGORY</th><th scope="col">TRANSACTIONS</th><th scope="col" className={styles.amountColumn}>SPENT</th></tr></thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.categoryId ?? "uncategorised"}>
                  <td>{category.categoryName}</td>
                  <td>{category.transactionCount}</td>
                  <td className={styles.amountColumn}>{formatMoney(category.amountPence)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.emptyMessage}>No spending in this pay period.</p>
      )}
    </section>
  );
}

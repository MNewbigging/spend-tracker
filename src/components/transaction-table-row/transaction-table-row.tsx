import type { Transaction } from "../../models/transaction";
import { formatDate, formatMoney } from "../../utils/formatting";
import styles from "./transaction-table-row.module.scss";

export function TransactionTableRow({ transaction, categoryName }: { transaction: Transaction; categoryName: string }) {
  return (
    <tr className={styles.row}>
      <td className={styles.dateCell}>{formatDate(transaction.date)}</td>
      <td className={styles.descriptionCell}>{transaction.description}</td>
      <td><span className={styles.tableCategory}><span />{categoryName}</span></td>
      <td className={`${styles.amountCell} ${transaction.amountPence > 0 ? styles.amountPositive : ""}`}>{formatMoney(transaction.amountPence)}</td>
    </tr>
  );
}

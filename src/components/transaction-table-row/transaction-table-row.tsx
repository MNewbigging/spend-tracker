import type { Transaction } from "../../models/transaction";
import { formatDate, formatMoney, splitDescriptionParts } from "../../utils/formatting";
import styles from "./transaction-table-row.module.scss";

export function TransactionTableRow({ transaction, categoryName }: { transaction: Transaction; categoryName: string }) {
  return (
    <tr className={styles.row}>
      <td className={styles.dateCell}>{formatDate(transaction.date)}</td>
      <td className={styles.descriptionCell} aria-label={transaction.description}>
        {splitDescriptionParts(transaction.description).map((part, index) => <span key={index}>{part}</span>)}
      </td>
      <td><span className={styles.tableCategory}><span />{categoryName}</span></td>
      <td className={`${styles.amountCell} ${transaction.amountPence > 0 ? styles.amountPositive : ""}`}>{formatMoney(transaction.amountPence)}</td>
    </tr>
  );
}

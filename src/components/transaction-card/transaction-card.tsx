import type { Transaction } from "../../models/transaction";
import { formatDate, formatMoney, splitDescriptionParts } from "../../utils/formatting";
import styles from "./transaction-card.module.scss";

export function TransactionCard({ transaction }: { transaction: Transaction }) {
  return (
    <article className={styles.transactionCard}>
      <div className={styles.cardTop}>
        <span className={styles.transactionDate}>{formatDate(transaction.date)}</span>
      </div>
      <h3 aria-label={transaction.description}>
        {splitDescriptionParts(transaction.description).map((part, index) => <span key={index}>{part}</span>)}
      </h3>
      <p className={`${styles.transactionAmount} ${transaction.amountPence >= 0 ? styles.amountPositive : ""}`}>
        {formatMoney(transaction.amountPence)}
      </p>
    </article>
  );
}

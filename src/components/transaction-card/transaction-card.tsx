import type { Transaction } from "../../models/transaction";
import { formatDate, formatMoney } from "../../utils/formatting";
import styles from "./transaction-card.module.scss";

export function TransactionCard({ transaction }: { transaction: Transaction }) {
  return (
    <article className={styles.transactionCard}>
      <div className={styles.cardTop}>
        <span className={styles.transactionType}><span className={styles.typeDot} /> TRANSACTION</span>
        <span className={styles.transactionDate}>{formatDate(transaction.date)}</span>
      </div>
      <h3>{transaction.description}</h3>
      <p className={`${styles.transactionAmount} ${transaction.amountPence >= 0 ? styles.amountPositive : ""}`}>
        {formatMoney(transaction.amountPence)}
      </p>
      <div className={styles.cardBottomNote}><span className={styles.tinyLock} aria-hidden="true">⌑</span> Original bank description preserved</div>
    </article>
  );
}

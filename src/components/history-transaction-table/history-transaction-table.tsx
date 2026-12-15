import type { HistoryTransaction } from "../../services/history-service";
import { TransactionTableRow } from "../transaction-table-row/transaction-table-row";
import styles from "./history-transaction-table.module.scss";

interface HistoryTransactionTableProps {
  transactions: HistoryTransaction[];
  periodLabel: string;
}

export function HistoryTransactionTable({ transactions, periodLabel }: HistoryTransactionTableProps) {
  return (
    <section className={styles.transactionCard}>
      <div className={styles.heading}>
        <div><h2>Transactions</h2><p>{periodLabel}</p></div>
        <span>{transactions.length} {transactions.length === 1 ? "transaction" : "transactions"}</span>
      </div>
      {transactions.length ? (
        <div className={styles.tableScroll}>
          <table>
            <thead><tr><th scope="col">DATE</th><th scope="col">DESCRIPTION</th><th scope="col">CATEGORY</th><th scope="col" className={styles.amountColumn}>AMOUNT</th></tr></thead>
            <tbody>
              {transactions.map((transaction) => (
                <TransactionTableRow key={transaction.id} transaction={transaction} categoryName={transaction.categoryName} />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.emptyMessage}>No transactions fall within this pay period.</p>
      )}
    </section>
  );
}

import type { Transaction } from "../models/transaction";
import { eventUpdater } from "../event-updater";

export class TransactionService {
  private transactions: Transaction[] = [];
  private currentIndex = 0;

  startCategorisation(transactions: Transaction[]) {
    if (!transactions.length) throw new Error("No transactions were found in this CSV.");
    this.transactions = transactions.map((transaction) => ({ ...transaction, categoryId: null }));
    this.currentIndex = 0;
    eventUpdater.fire("transactions-changed");
  }

  getCurrent(): Transaction | null {
    return this.transactions[this.currentIndex] ?? null;
  }

  getProgress() {
    return {
      current: Math.min(this.currentIndex + 1, this.transactions.length),
      total: this.transactions.length,
      complete: this.transactions.length > 0 && this.currentIndex >= this.transactions.length,
    };
  }

  categoriseCurrent(categoryId: string) {
    const current = this.getCurrent();
    if (!current) return;

    this.transactions[this.currentIndex] = { ...current, categoryId };
    this.currentIndex += 1;
    eventUpdater.fire("transactions-changed");
  }

  getAll(): Transaction[] {
    return this.transactions.map((transaction) => ({ ...transaction }));
  }
}

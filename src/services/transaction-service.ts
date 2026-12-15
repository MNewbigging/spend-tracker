import type { CsvImportMetadata } from "../models/csv-import";
import type { Transaction } from "../models/transaction";
import { eventUpdater } from "../event-updater";
import type { TransactionRepository } from "../repositories/transaction-repository";
import type { AuthService } from "./auth-service";

export class TransactionService {
  private transactions: Transaction[] = [];
  private currentBatchId: string | null = null;
  private stagedImport: { batchId: string; metadataKey: string } | null = null;

  constructor(
    private readonly repository: TransactionRepository,
    private readonly auth: AuthService,
  ) {}

  async load(): Promise<void> {
    const userId = this.auth.requireUserId();
    const activeBatch = await this.repository.getActiveImportBatch(userId);
    let batch = activeBatch ?? await this.repository.getLatestCompletedImportBatch(userId);

    if (!batch) {
      this.clear();
      return;
    }

    let transactions = await this.repository.getBatchTransactions(userId, batch.id, batch.sourceFile);
    if (activeBatch && !transactions.length) {
      batch = await this.repository.getLatestCompletedImportBatch(userId);
      transactions = batch
        ? await this.repository.getBatchTransactions(userId, batch.id, batch.sourceFile)
        : [];
    }

    if (!batch) {
      this.transactions = [];
      this.currentBatchId = null;
      eventUpdater.fire("transactions-changed");
      return;
    }

    this.transactions = transactions;
    this.currentBatchId = this.transactions.length ? batch.id : null;

    if (activeBatch?.id === batch.id && this.currentBatchId && this.isComplete()) {
      await this.repository.completeImportBatch(userId, activeBatch.id);
    }

    eventUpdater.fire("transactions-changed");
  }

  getCurrent(): Transaction | null {
    if (!this.currentBatchId) return null;
    return this.transactions.find((transaction) => transaction.categoryId === null) ?? null;
  }

  getProgress() {
    const categorized = this.transactions.filter((transaction) => transaction.categoryId !== null).length;
    return {
      current: Math.min(categorized + 1, this.transactions.length),
      total: this.transactions.length,
      complete: this.transactions.length > 0 && categorized === this.transactions.length,
    };
  }

  async startCategorisation(transactions: Transaction[], metadata: CsvImportMetadata): Promise<void> {
    if (!transactions.length) throw new Error("No transactions were found in this CSV.");
    if (this.getCurrent()) throw new Error("Finish categorising the current import before starting another.");

    const userId = this.auth.requireUserId();
    const metadataKey = JSON.stringify(metadata);
    const batchId = this.stagedImport?.metadataKey === metadataKey
      ? this.stagedImport.batchId
      : crypto.randomUUID();
    this.stagedImport = { batchId, metadataKey };

    await this.repository.createImportBatch(userId, batchId, metadata);
    const rows = transactions.map((transaction) => ({
      ...transaction,
      sourceFile: metadata.sourceFile,
      importBatchId: batchId,
    }));
    const savedTransactions = await this.repository.saveImportTransactions(userId, batchId, rows, metadata.sourceFile);
    this.transactions = savedTransactions;
    this.currentBatchId = batchId;
    this.stagedImport = null;
    eventUpdater.fire("transactions-changed");
  }

  async categoriseCurrent(categoryId: string): Promise<void> {
    const current = this.getCurrent();
    if (!current || !this.currentBatchId) return;

    const userId = this.auth.requireUserId();
    await this.repository.updateCategory(userId, current.id, categoryId);
    this.transactions = this.transactions.map((transaction) =>
      transaction.id === current.id ? { ...transaction, categoryId } : transaction,
    );

    if (this.isComplete()) {
      await this.repository.completeImportBatch(userId, this.currentBatchId);
    }
    eventUpdater.fire("transactions-changed");
  }

  async cancelCurrentImport(): Promise<void> {
    const batchId = this.currentBatchId;
    if (!batchId || !this.getCurrent()) {
      throw new Error("There is no import in progress to cancel.");
    }

    await this.repository.cancelImportBatch(this.auth.requireUserId(), batchId);
    this.transactions = [];
    this.currentBatchId = null;
    this.stagedImport = null;
    await this.load();
  }

  getAll(): Transaction[] {
    return this.transactions.map((transaction) => ({ ...transaction }));
  }

  clear() {
    this.transactions = [];
    this.currentBatchId = null;
    this.stagedImport = null;
    eventUpdater.fire("transactions-changed");
  }

  resetImportAttempt() {
    this.stagedImport = null;
  }

  private isComplete(): boolean {
    return this.transactions.length > 0 && this.transactions.every((transaction) => transaction.categoryId !== null);
  }
}

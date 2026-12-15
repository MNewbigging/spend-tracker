import type { CsvImportMetadata } from "../models/csv-import";
import type { Transaction } from "../models/transaction";

export interface ImportBatchSummary {
  id: string;
  sourceFile: string | null;
}

export interface TransactionRepository {
  createImportBatch(userId: string, batchId: string, metadata: CsvImportMetadata): Promise<void>;
  saveImportTransactions(userId: string, batchId: string, transactions: Transaction[], sourceFile: string): Promise<Transaction[]>;
  getActiveImportBatch(userId: string): Promise<ImportBatchSummary | null>;
  getLatestCompletedImportBatch(userId: string): Promise<ImportBatchSummary | null>;
  getBatchTransactions(userId: string, batchId: string, sourceFile: string | null): Promise<Transaction[]>;
  getTransactionsForDateRange(userId: string, startDate: string, endDate: string): Promise<Transaction[]>;
  updateCategory(userId: string, transactionId: string, categoryId: string): Promise<void>;
  completeImportBatch(userId: string, batchId: string): Promise<void>;
  cancelImportBatch(userId: string, batchId: string): Promise<void>;
}

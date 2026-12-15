import type { CsvImportMetadata } from "../models/csv-import";
import type { Transaction, TransactionSource } from "../models/transaction";
import { supabase } from "../utils/supabase";
import type { ImportBatchSummary, TransactionRepository } from "./transaction-repository";

interface TransactionRow {
  id: string;
  transaction_date: string;
  description: string;
  amount_pence: number;
  category_id: string | null;
  source: TransactionSource;
  import_batch_id: string | null;
  source_row_number: number | null;
}

export class SupabaseTransactionRepository implements TransactionRepository {
  async createImportBatch(userId: string, batchId: string, metadata: CsvImportMetadata): Promise<void> {
    const { error } = await supabase
      .from("import_batches")
      .upsert({
        id: batchId,
        user_id: userId,
        source: "csv",
        source_file: metadata.sourceFile,
        column_mapping: {
          headers: metadata.headers,
          mapping: metadata.mapping,
          hasHeaderRow: metadata.hasHeaderRow,
        },
      }, { onConflict: "id", ignoreDuplicates: true });
    if (error) throw error;
  }

  async saveImportTransactions(userId: string, batchId: string, transactions: Transaction[], sourceFile: string): Promise<Transaction[]> {
    const rows = transactions.map((transaction) => ({
      id: transaction.id,
      user_id: userId,
      transaction_date: transaction.date,
      description: transaction.description,
      amount_pence: transaction.amountPence,
      category_id: transaction.categoryId,
      source: transaction.source,
      import_batch_id: batchId,
      source_row_number: transaction.sourceRowNumber,
    }));

    const { error } = await supabase
      .from("transactions")
      .upsert(rows, {
        onConflict: "import_batch_id,source_row_number",
        ignoreDuplicates: true,
      });
    if (error) throw error;
    return this.getBatchTransactions(userId, batchId, sourceFile);
  }

  async getActiveImportBatch(userId: string): Promise<ImportBatchSummary | null> {
    const { data, error } = await supabase
      .from("import_batches")
      .select("id, source_file")
      .eq("user_id", userId)
      .eq("status", "categorising")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const row = data as { id: string; source_file: string | null };
    return { id: row.id, sourceFile: row.source_file };
  }

  async getLatestCompletedImportBatch(userId: string): Promise<ImportBatchSummary | null> {
    const { data, error } = await supabase
      .from("import_batches")
      .select("id, source_file")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const row = data as { id: string; source_file: string | null };
    return { id: row.id, sourceFile: row.source_file };
  }

  async getBatchTransactions(userId: string, batchId: string, sourceFile: string | null): Promise<Transaction[]> {
    const rows: TransactionRow[] = [];
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await supabase
        .from("transactions")
        .select("id, transaction_date, description, amount_pence, category_id, source, import_batch_id, source_row_number")
        .eq("user_id", userId)
        .eq("import_batch_id", batchId)
        .order("source_row_number", { ascending: true })
        .range(offset, offset + pageSize - 1);
      if (error) throw error;
      const page = (data ?? []) as TransactionRow[];
      rows.push(...page);
      if (page.length < pageSize) break;
    }

    return rows.map((row) => toTransaction(row, sourceFile));
  }

  async getTransactionsForDateRange(userId: string, startDate: string, endDate: string): Promise<Transaction[]> {
    const rows: TransactionRow[] = [];
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await supabase
        .from("transactions")
        .select("id, transaction_date, description, amount_pence, category_id, source, import_batch_id, source_row_number")
        .eq("user_id", userId)
        .gte("transaction_date", startDate)
        .lte("transaction_date", endDate)
        .order("transaction_date", { ascending: false })
        .range(offset, offset + pageSize - 1);
      if (error) throw error;
      const page = (data ?? []) as TransactionRow[];
      rows.push(...page);
      if (page.length < pageSize) break;
    }
    return rows.map((row) => toTransaction(row, null));
  }

  async updateCategory(userId: string, transactionId: string, categoryId: string): Promise<void> {
    const { data, error } = await supabase
      .from("transactions")
      .update({ category_id: categoryId })
      .eq("user_id", userId)
      .eq("id", transactionId)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("This transaction could not be found.");
  }

  async completeImportBatch(userId: string, batchId: string): Promise<void> {
    const { data, error } = await supabase
      .from("import_batches")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("id", batchId)
      .eq("status", "categorising")
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("This import batch could not be completed.");
  }

  async cancelImportBatch(userId: string, batchId: string): Promise<void> {
    const { data, error } = await supabase
      .from("import_batches")
      .delete()
      .eq("user_id", userId)
      .eq("id", batchId)
      .eq("status", "categorising")
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("This import is no longer in progress and could not be cancelled.");
  }
}

function toTransaction(row: TransactionRow, sourceFile: string | null): Transaction {
  return {
    id: row.id,
    date: row.transaction_date,
    description: row.description,
    amountPence: row.amount_pence,
    categoryId: row.category_id,
    source: row.source,
    sourceFile,
    importBatchId: row.import_batch_id,
    sourceRowNumber: row.source_row_number,
  };
}

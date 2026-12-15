export type TransactionSource = "csv" | "manual" | "monzo";

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amountPence: number;
  categoryId: string | null;
  source: TransactionSource;
  sourceFile: string | null;
  importBatchId: string | null;
  sourceRowNumber: number | null;
}

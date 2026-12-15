export type CsvAmountMode = "single" | "split";

export interface CsvColumnMapping {
  date: number | null;
  description: number | null;
  amount: number | null;
  debit: number | null;
  credit: number | null;
  amountMode: CsvAmountMode;
}

export interface CsvImportDraft {
  sourceFile: string;
  headers: string[];
  allRows: string[][];
  suggestedMapping: CsvColumnMapping;
}

export interface CsvImportMetadata {
  sourceFile: string;
  headers: string[];
  mapping: CsvColumnMapping;
  hasHeaderRow: boolean;
}

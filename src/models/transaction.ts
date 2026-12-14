export interface Transaction {
  id: string;
  date: string;
  description: string;
  amountPence: number;
  categoryId: string | null;
  sourceFile: string;
}

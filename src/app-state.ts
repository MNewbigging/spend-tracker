import { CategoryService } from "./services/category-service";
import { CsvImportService } from "./services/csv-import-service";
import { TransactionService } from "./services/transaction-service";

class AppState {
  readonly categories = new CategoryService();
  readonly imports = new CsvImportService();
  readonly transactions = new TransactionService();
}

export const appState = new AppState();

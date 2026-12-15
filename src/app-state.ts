import { HouseholdSettingsService } from "./services/household-settings-service";
import { AuthService } from "./services/auth-service";
import { CategoryService } from "./services/category-service";
import { CsvImportService } from "./services/csv-import-service";
import { HistoryService } from "./services/history-service";
import { TransactionService } from "./services/transaction-service";
import { SupabaseAuthRepository } from "./repositories/supabase-auth-repository";
import { SupabaseCategoryRepository } from "./repositories/supabase-category-repository";
import { SupabaseHouseholdSettingsRepository } from "./repositories/supabase-household-settings-repository";
import { SupabaseTransactionRepository } from "./repositories/supabase-transaction-repository";

class AppState {
  readonly auth: AuthService;
  readonly categories: CategoryService;
  readonly imports = new CsvImportService();
  readonly transactions: TransactionService;
  readonly householdSettings: HouseholdSettingsService;
  readonly history: HistoryService;

  constructor() {
    const transactionRepository = new SupabaseTransactionRepository();
    this.auth = new AuthService(new SupabaseAuthRepository());
    this.categories = new CategoryService(new SupabaseCategoryRepository(), this.auth);
    this.transactions = new TransactionService(transactionRepository, this.auth);
    this.householdSettings = new HouseholdSettingsService(new SupabaseHouseholdSettingsRepository(), this.auth);
    this.history = new HistoryService(transactionRepository, this.auth, this.categories, this.householdSettings);
  }

  async loadUserData(): Promise<void> {
    await Promise.all([
      this.categories.load(),
      this.transactions.load(),
      this.householdSettings.load(),
    ]);
  }

  clearUserData(): void {
    this.categories.clear();
    this.transactions.clear();
    this.householdSettings.clear();
  }
}

export const appState = new AppState();

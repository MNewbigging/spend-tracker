import { useState, type ChangeEvent } from "react";
import { appState } from "../../app-state";
import type { CsvColumnMapping, CsvImportDraft } from "../../models/csv-import";
import type { Transaction } from "../../models/transaction";
import { useEventUpdater } from "../hooks/use-event-updater";
import { AppHeader } from "../app-header/app-header";
import { CsvColumnMappingPanel } from "../csv-column-mapping/csv-column-mapping";
import { CsvUploadPanel } from "../csv-upload-panel/csv-upload-panel";
import { ImportCompleteTable } from "../import-complete-table/import-complete-table";
import { PageHeading } from "../page-heading/page-heading";
import { TransactionCategorisation } from "../transaction-categorisation/transaction-categorisation";
import styles from "./app.module.scss";

const emptyColumnMapping: CsvColumnMapping = {
  date: null,
  description: null,
  amount: null,
  debit: null,
  credit: null,
  amountMode: "single",
};

export function App() {
  useEventUpdater("transactions-changed", "categories-changed");
  const [importError, setImportError] = useState("");
  const [pendingCsv, setPendingCsv] = useState<CsvImportDraft | null>(null);
  const [columnMapping, setColumnMapping] = useState<CsvColumnMapping>(emptyColumnMapping);
  const [hasHeaderRow, setHasHeaderRow] = useState(true);

  const currentTransaction = appState.transactions.getCurrent();
  const progress = appState.transactions.getProgress();
  const transactions = appState.transactions.getAll();
  const categories = appState.categories.getAll();

  async function handleFileSelected(file: File) {
    setImportError("");
    try {
      const draft = appState.imports.inspectCsv(await file.text(), file.name);
      setPendingCsv(draft);
      setColumnMapping(draft.suggestedMapping);
      setHasHeaderRow(true);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "We couldn't read this CSV file.");
    }
  }

  function handleStartImport() {
    if (!pendingCsv) return;
    setImportError("");
    try {
      const importedTransactions = appState.imports.createTransactions(pendingCsv, columnMapping, hasHeaderRow);
      appState.transactions.startCategorisation(importedTransactions);
      setPendingCsv(null);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "We couldn't read these transaction rows.");
    }
  }

  function handleMappedColumnChange(field: keyof Omit<CsvColumnMapping, "amountMode">, value: string) {
    setColumnMapping((current) => ({ ...current, [field]: value === "" ? null : Number(value) }));
  }

  function handleCategorise(categoryId: string) {
    if (currentTransaction) appState.transactions.categoriseCurrent(categoryId);
  }

  function handleAddCategory(name: string) {
    return appState.categories.add(name);
  }

  function handleHeaderRowChange(hasHeaders: boolean) {
    setHasHeaderRow(hasHeaders);
    setColumnMapping(hasHeaders ? pendingCsv?.suggestedMapping ?? emptyColumnMapping : emptyColumnMapping);
    setImportError("");
  }

  return (
    <div className={styles.appShell}>
      <AppHeader />
      <main className={styles.mainContent}>
        <PageHeading sourceFile={currentTransaction?.sourceFile ?? null} />

        {!transactions.length && !pendingCsv && (
          <CsvUploadPanel error={importError} onSelectFile={handleFileSelected} />
        )}

        {pendingCsv && (
          <CsvColumnMappingPanel
            draft={pendingCsv}
            mapping={columnMapping}
            hasHeaderRow={hasHeaderRow}
            error={importError}
            onMappingChange={handleMappedColumnChange}
            onAmountModeChange={(amountMode) => setColumnMapping((current) => ({ ...current, amountMode }))}
            onHeaderRowChange={handleHeaderRowChange}
            onCancel={() => { setPendingCsv(null); setImportError(""); }}
            onContinue={handleStartImport}
          />
        )}

        {currentTransaction && (
          <TransactionCategorisation
            categories={categories}
            transaction={currentTransaction}
            current={progress.current}
            total={progress.total}
            onCategorise={handleCategorise}
            onAddCategory={handleAddCategory}
          />
        )}

        {transactions.length > 0 && progress.complete && (
          <ImportCompleteTable transactions={transactions} categories={categories} />
        )}
      </main>
    </div>
  );
}

import { useState } from "react";
import { appState } from "../../app-state";
import type { CsvColumnMapping, CsvImportDraft } from "../../models/csv-import";
import { useEventUpdater } from "../hooks/use-event-updater";
import { CsvColumnMappingPanel } from "../csv-column-mapping/csv-column-mapping";
import { CsvUploadPanel } from "../csv-upload-panel/csv-upload-panel";
import { ImportCompleteTable } from "../import-complete-table/import-complete-table";
import { TransactionCategorisation } from "../transaction-categorisation/transaction-categorisation";
import styles from "./transaction-import-page.module.scss";

const emptyColumnMapping: CsvColumnMapping = {
  date: null,
  description: null,
  amount: null,
  debit: null,
  credit: null,
  amountMode: "single",
};

export function TransactionImportPage() {
  useEventUpdater("transactions-changed", "categories-changed");
  const [isImporting, setIsImporting] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [isCancellingImport, setIsCancellingImport] = useState(false);
  const [categorisationError, setCategorisationError] = useState("");
  const [cancelImportError, setCancelImportError] = useState("");
  const [importError, setImportError] = useState("");
  const [pendingCsv, setPendingCsv] = useState<CsvImportDraft | null>(null);
  const [columnMapping, setColumnMapping] = useState<CsvColumnMapping>(emptyColumnMapping);
  const [hasHeaderRow, setHasHeaderRow] = useState(true);

  const currentTransaction = appState.transactions.getCurrent();
  const progress = appState.transactions.getProgress();
  const transactions = appState.transactions.getAll();
  const categories = appState.categories.getAll();

  async function handleFileSelected(file: File) {
    appState.transactions.resetImportAttempt();
    setImportError("");
    try {
      const draft = appState.imports.inspectCsv(await file.text(), file.name);
      setPendingCsv(draft);
      setColumnMapping(draft.suggestedMapping);
      setHasHeaderRow(true);
    } catch (error) {
      setImportError(readError(error, "We couldn't read this CSV file."));
    }
  }

  async function handleStartImport() {
    if (!pendingCsv || isImporting) return;
    setImportError("");
    setIsImporting(true);
    try {
      const importedTransactions = appState.imports.createTransactions(pendingCsv, columnMapping, hasHeaderRow);
      await appState.transactions.startCategorisation(importedTransactions, {
        sourceFile: pendingCsv.sourceFile,
        headers: pendingCsv.headers,
        mapping: columnMapping,
        hasHeaderRow,
      });
      setPendingCsv(null);
    } catch (error) {
      setImportError(readError(error, "We couldn't save these transaction rows."));
    } finally {
      setIsImporting(false);
    }
  }

  async function handleCategorise(categoryId: string) {
    if (isSavingCategory) return;
    setCategorisationError("");
    setIsSavingCategory(true);
    try {
      await appState.transactions.categoriseCurrent(categoryId);
    } catch (error) {
      setCategorisationError(readError(error, "We couldn't save that category."));
    } finally {
      setIsSavingCategory(false);
    }
  }

  async function handleCancelCurrentImport() {
    if (isCancellingImport || isSavingCategory) return;
    const confirmed = window.confirm(
      "Cancel this import? All transactions from this CSV will be removed, including any you have already categorised.",
    );
    if (!confirmed) return;

    setCancelImportError("");
    setIsCancellingImport(true);
    try {
      await appState.transactions.cancelCurrentImport();
      setCategorisationError("");
    } catch (error) {
      setCancelImportError(readError(error, "We couldn't cancel this import."));
    } finally {
      setIsCancellingImport(false);
    }
  }

  function handleMappedColumnChange(field: keyof Omit<CsvColumnMapping, "amountMode">, value: string) {
    setColumnMapping((current) => ({ ...current, [field]: value === "" ? null : Number(value) }));
  }

  function handleHeaderRowChange(hasHeaders: boolean) {
    setHasHeaderRow(hasHeaders);
    setColumnMapping(hasHeaders ? pendingCsv?.suggestedMapping ?? emptyColumnMapping : emptyColumnMapping);
    setImportError("");
  }

  function handleCancelImportMapping() {
    setPendingCsv(null);
    setImportError("");
    appState.transactions.resetImportAttempt();
    void appState.transactions.load().catch((error: unknown) => {
      setImportError(readError(error, "We couldn't reload your transactions."));
    });
  }

  return (
    <section className={styles.importPage}>
      {!currentTransaction && !pendingCsv && (
        <CsvUploadPanel hasTransactions={transactions.length > 0} error={importError} onSelectFile={handleFileSelected} />
      )}

      {pendingCsv && (
        <CsvColumnMappingPanel
          draft={pendingCsv}
          mapping={columnMapping}
          hasHeaderRow={hasHeaderRow}
          error={importError}
          isProcessing={isImporting}
          onMappingChange={handleMappedColumnChange}
          onAmountModeChange={(amountMode) => setColumnMapping((current) => ({ ...current, amountMode }))}
          onHeaderRowChange={handleHeaderRowChange}
          onCancel={handleCancelImportMapping}
          onContinue={() => { void handleStartImport(); }}
        />
      )}

      {currentTransaction && (
        <TransactionCategorisation
          categories={categories}
          transaction={currentTransaction}
          current={progress.current}
          total={progress.total}
          isUpdating={isSavingCategory}
          isCancellingImport={isCancellingImport}
          error={categorisationError}
          cancelError={cancelImportError}
          onCancelImport={() => { void handleCancelCurrentImport(); }}
          onCategorise={handleCategorise}
          onAddCategory={(name) => appState.categories.add(name)}
        />
      )}

      {transactions.length > 0 && progress.complete && (
        <ImportCompleteTable transactions={transactions} categories={categories} />
      )}
    </section>
  );
}

function readError(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

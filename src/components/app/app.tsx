import { useEffect, useState } from "react";
import { appState } from "../../app-state";
import type { CsvColumnMapping, CsvImportDraft } from "../../models/csv-import";
import { useEventUpdater } from "../hooks/use-event-updater";
import { AppHeader, type AppView } from "../app-header/app-header";
import { CsvColumnMappingPanel } from "../csv-column-mapping/csv-column-mapping";
import { CsvUploadPanel } from "../csv-upload-panel/csv-upload-panel";
import { HistoryPage } from "../history-page/history-page";
import { ImportCompleteTable } from "../import-complete-table/import-complete-table";
import { PageHeading } from "../page-heading/page-heading";
import { SignInPanel } from "../sign-in-panel/sign-in-panel";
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
  useEventUpdater("auth-changed", "transactions-changed", "categories-changed");
  const [authError, setAuthError] = useState("");
  const [dataError, setDataError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [categorisationError, setCategorisationError] = useState("");
  const [activeView, setActiveView] = useState<AppView>("import");
  const [importError, setImportError] = useState("");
  const [pendingCsv, setPendingCsv] = useState<CsvImportDraft | null>(null);
  const [columnMapping, setColumnMapping] = useState<CsvColumnMapping>(emptyColumnMapping);
  const [hasHeaderRow, setHasHeaderRow] = useState(true);

  const authInitialized = appState.auth.isInitialized();
  const currentUser = appState.auth.getCurrentUser();
  const userId = currentUser?.id ?? null;

  useEffect(() => {
    appState.transactions.resetImportAttempt();
    setPendingCsv(null);
    setColumnMapping(emptyColumnMapping);
    setHasHeaderRow(true);
    setImportError("");
    setCategorisationError("");
    setActiveView("import");
  }, [userId]);

  useEffect(() => {
    let mounted = true;
    appState.auth.initialize().catch((error: unknown) => {
      if (mounted) setAuthError(readError(error, "We couldn't connect to your account."));
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!authInitialized || !userId) {
      setLoadedUserId(null);
      setIsLoadingData(false);
      if (authInitialized) appState.clearUserData();
      return () => { active = false; };
    }

    setIsLoadingData(true);
    setDataError("");
    void appState.loadUserData()
      .then(() => {
        if (active) setLoadedUserId(userId);
      })
      .catch((error: unknown) => {
        if (active) setDataError(readError(error, "We couldn't load your spending data."));
      })
      .finally(() => {
        if (active) setIsLoadingData(false);
      });

    return () => { active = false; };
  }, [authInitialized, userId, loadAttempt]);

  const currentTransaction = appState.transactions.getCurrent();
  const progress = appState.transactions.getProgress();
  const transactions = appState.transactions.getAll();
  const categories = appState.categories.getAll();

  async function handleSignIn(email: string, password: string) {
    setAuthError("");
    setIsSigningIn(true);
    try {
      await appState.auth.signIn(email, password);
    } catch (error) {
      setAuthError(readError(error, "We couldn't sign you in. Check your email and password."));
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    setAuthError("");
    setIsSigningOut(true);
    try {
      await appState.auth.signOut();
    } catch (error) {
      setAuthError(readError(error, "We couldn't sign you out."));
    } finally {
      setIsSigningOut(false);
    }
  }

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
      setDataError(readError(error, "We couldn't reload your transactions."));
    });
  }

  return (
    <div className={styles.appShell}>
      <AppHeader
        userEmail={currentUser?.email ?? undefined}
        isSigningOut={isSigningOut}
        onSignOut={userId ? () => { void handleSignOut(); } : undefined}
        activeView={activeView}
        onNavigate={userId ? setActiveView : undefined}
      />
      <main className={styles.mainContent}>
        {!authInitialized && <StatusMessage>Connecting to your account…</StatusMessage>}

        {authInitialized && !userId && (
          <SignInPanel error={authError} isSubmitting={isSigningIn} onSignIn={handleSignIn} />
        )}

        {authInitialized && userId && (isLoadingData || loadedUserId !== userId) && !dataError && (
          <StatusMessage>Loading your spending data…</StatusMessage>
        )}

        {authInitialized && userId && dataError && (
          <section className={styles.statusCard}>
            <p className={styles.errorMessage} role="alert">{dataError}</p>
            <button className={styles.retryButton} onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Try again</button>
          </section>
        )}

        {authInitialized && userId && authError && !dataError && (
          <p className={styles.errorBanner} role="alert">{authError}</p>
        )}

        {authInitialized && userId && loadedUserId === userId && !isLoadingData && !dataError && (
          <>
            {activeView === "import" && <>
              <PageHeading sourceFile={currentTransaction?.sourceFile ?? transactions[0]?.sourceFile ?? null} />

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
                  error={categorisationError}
                  onCategorise={handleCategorise}
                  onAddCategory={(name) => appState.categories.add(name)}
                />
              )}

              {transactions.length > 0 && progress.complete && (
                <ImportCompleteTable transactions={transactions} categories={categories} />
              )}
            </>}
            {activeView === "history" && <HistoryPage />}
          </>
        )}
      </main>
    </div>
  );
}

function StatusMessage({ children }: { children: string }) {
  return <section className={styles.statusCard} aria-live="polite">{children}</section>;
}

function readError(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

import { useEffect, useState } from "react";
import { appState } from "../../app-state";
import type { HistoryPeriod } from "../../services/history-service";
import { formatMoney } from "../../utils/formatting";
import { useEventUpdater } from "../hooks/use-event-updater";
import { CategorySpendingTable } from "../category-spending-table/category-spending-table";
import { HistoryTransactionTable } from "../history-transaction-table/history-transaction-table";
import { PayPeriodSettings } from "../pay-period-settings/pay-period-settings";
import { PeriodNavigation } from "../period-navigation/period-navigation";
import styles from "./history-page.module.scss";

export function HistoryPage() {
  const dataVersion = useEventUpdater("transactions-changed", "categories-changed", "household-settings-changed");
  const settings = appState.householdSettings.get();
  const [periodOffset, setPeriodOffset] = useState(0);
  const [period, setPeriod] = useState<HistoryPeriod | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    void appState.history.getPeriod(periodOffset)
      .then((result) => {
        if (active) setPeriod(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "We couldn't load this pay period.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [periodOffset, settings.spendingPeriodStartDay, settings.spendingPeriodEndDay, dataVersion, reloadCount]);

  async function handleSaveSettings(startDay: number, endDay: number) {
    await appState.householdSettings.update({
      spendingPeriodStartDay: startDay,
      spendingPeriodEndDay: endDay,
    });
    setPeriodOffset(0);
  }

  return (
    <section className={styles.historyPage}>
      <div className={styles.pageHeading}>
        <div>
          <h1>Spending history</h1>
          <p>Browse transactions by your household’s pay period.</p>
        </div>
      </div>

      {error && (
        <div className={styles.errorCard}>
          <p role="alert">{error}</p>
          <button onClick={() => setReloadCount((count) => count + 1)}>Try again</button>
        </div>
      )}

      {period && !error && (
        <>
          <PeriodNavigation label={period.label} offset={periodOffset} onChange={setPeriodOffset} />

          <div className={styles.summaryGrid} aria-label="Pay period totals">
            <SummaryCard label="Money out" value={formatMoney(period.moneyOutPence)} />
            <SummaryCard label="Money in" value={formatMoney(period.moneyInPence)} />
            <SummaryCard label="Transactions" value={period.transactions.length.toString()} />
          </div>

          <div className={styles.detailsGrid}>
            <CategorySpendingTable categories={period.categorySpending} />
            <PayPeriodSettings
              startDay={settings.spendingPeriodStartDay}
              endDay={settings.spendingPeriodEndDay}
              onSave={handleSaveSettings}
            />
          </div>

          <HistoryTransactionTable transactions={period.transactions} periodLabel={period.label} />
        </>
      )}

      {isLoading && <div className={styles.loadingCard} aria-live="polite">Loading transactions…</div>}
    </section>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <article className={styles.summaryCard}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

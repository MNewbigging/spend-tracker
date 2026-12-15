import { appState } from "../../app-state";
import { useEventUpdater } from "../hooks/use-event-updater";
import { PayPeriodSettings } from "../pay-period-settings/pay-period-settings";
import styles from "./settings-page.module.scss";

export function SettingsPage() {
  useEventUpdater("household-settings-changed");
  const settings = appState.householdSettings.get();

  return (
    <section className={styles.settingsPage}>
      <h1 className={styles.visuallyHidden}>Household settings</h1>
      <PayPeriodSettings
        startDay={settings.spendingPeriodStartDay}
        endDay={settings.spendingPeriodEndDay}
        onSave={(startDay, endDay) => appState.householdSettings.update({
          spendingPeriodStartDay: startDay,
          spendingPeriodEndDay: endDay,
        })}
      />
    </section>
  );
}

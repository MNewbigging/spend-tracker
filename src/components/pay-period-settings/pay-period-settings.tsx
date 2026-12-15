import { useEffect, useState, type FormEvent } from "react";
import styles from "./pay-period-settings.module.scss";

interface PayPeriodSettingsProps {
  startDay: number;
  endDay: number;
  onSave: (startDay: number, endDay: number) => Promise<void>;
}

export function PayPeriodSettings({ startDay, endDay, onSave }: PayPeriodSettingsProps) {
  const [startValue, setStartValue] = useState(String(startDay));
  const [endValue, setEndValue] = useState(String(endDay));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setStartValue(String(startDay));
    setEndValue(String(endDay));
  }, [startDay, endDay]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setIsSaving(true);
    try {
      await onSave(Number(startValue), Number(endValue));
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't save these dates.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className={styles.settingsCard}>
      <h2>Pay-period dates</h2>
      <p>Set the days that mark the start and end of your household’s monthly spending period.</p>
      <form onSubmit={handleSubmit}>
        <label>
          <span>Starts on day</span>
          <input type="number" min="1" max="31" required value={startValue} onChange={(event) => setStartValue(event.target.value)} />
        </label>
        <span className={styles.rangeDivider}>to</span>
        <label>
          <span>Ends on day</span>
          <input type="number" min="1" max="31" required value={endValue} onChange={(event) => setEndValue(event.target.value)} />
        </label>
        <button className={styles.saveButton} type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save dates"}
        </button>
      </form>
      <p className={styles.hint}>For example, 25 to 24 runs from the 25th of one month through the 24th of the next.</p>
      {error && <p className={styles.errorMessage} role="alert">{error}</p>}
      {saved && <p className={styles.successMessage} role="status">Pay-period dates saved.</p>}
    </section>
  );
}

import { useRef, type ChangeEvent } from "react";
import styles from "./csv-upload-panel.module.scss";

export function CsvUploadPanel({ error, onSelectFile }: { error: string; onSelectFile: (file: File) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onSelectFile(file);
    event.target.value = "";
  }

  return (
    <section className={styles.welcomeCard}>
      <div className={styles.welcomeCopy}>
        <span className={styles.stepLabel}><span className={styles.stepNumber}>01</span> GET STARTED</span>
        <h2>Start with your transactions</h2>
        <p>Upload a bank CSV to review each transaction and choose a category. Your file is read in this browser.</p>
        <button className={styles.primaryButton} onClick={() => fileInput.current?.click()}>
          <span className={styles.buttonPlus} aria-hidden="true">↑</span> Add transactions from CSV
        </button>
        <input ref={fileInput} className={styles.visuallyHidden} type="file" accept=".csv,text/csv" onChange={handleFileChange} />
        {error && <p className={styles.errorMessage} role="alert">{error}</p>}
      </div>
      <div className={styles.welcomeArt} aria-hidden="true">
        <div className={`${styles.artOrbit} ${styles.orbitOne}`} /><div className={`${styles.artOrbit} ${styles.orbitTwo}`} />
        <div className={styles.artCard}>
          <span className={styles.artCardLabel}>THIS MONTH</span><span className={styles.artCardValue}>£—</span>
          <span className={styles.artCardRule} /><span className={styles.artBars}><i /><i /><i /><i /><i /></span>
        </div>
        <span className={`${styles.artSpark} ${styles.sparkOne}`}>✳</span><span className={`${styles.artSpark} ${styles.sparkTwo}`}>✳</span>
      </div>
    </section>
  );
}

import { useRef, type ChangeEvent } from "react";
import styles from "./csv-upload-panel.module.scss";

export function CsvUploadPanel({ error, onSelectFile, hasTransactions = false }: { error: string; onSelectFile: (file: File) => void; hasTransactions?: boolean }) {
  const fileInput = useRef<HTMLInputElement>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onSelectFile(file);
    event.target.value = "";
  }

  return (
    <section className={styles.welcomeCard}>
      <div className={styles.welcomeCopy}>
        <h2>{hasTransactions ? "Add more transactions" : "Start with your transactions"}</h2>
        <p>{hasTransactions ? "Upload another bank CSV to add more activity." : "Upload a bank CSV to review each transaction and choose a category."}</p>
        <button className={styles.primaryButton} onClick={() => fileInput.current?.click()}>
          <span className={styles.buttonPlus} aria-hidden="true">↑</span> Add transactions from CSV
        </button>
        <input ref={fileInput} className={styles.visuallyHidden} type="file" accept=".csv,text/csv" onChange={handleFileChange} />
        {error && <p className={styles.errorMessage} role="alert">{error}</p>}
      </div>
      <div className={styles.welcomeArt} aria-hidden="true">
        <div className={`${styles.artOrbit} ${styles.orbitOne}`} /><div className={`${styles.artOrbit} ${styles.orbitTwo}`} />
        <div className={styles.artCard}>
          <span className={styles.artCardValue}>£—</span>
          <span className={styles.artCardRule} /><span className={styles.artBars}><i /><i /><i /><i /><i /></span>
        </div>
        <span className={`${styles.artSpark} ${styles.sparkOne}`}>✳</span><span className={`${styles.artSpark} ${styles.sparkTwo}`}>✳</span>
      </div>
    </section>
  );
}

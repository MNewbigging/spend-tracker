import styles from "./page-heading.module.scss";

export function PageHeading({ sourceFile }: { sourceFile: string | null }) {
  return (
    <section className={styles.pageHeading}>
      <div>
        <p className={styles.eyebrow}>YOUR MONEY, MADE CLEAR</p>
        <h1>Spending tracker</h1>
        <p className={styles.pageDescription}>Bring your transactions together and give every pound a place.</p>
      </div>
      {sourceFile && (
        <div className={styles.importFilePill} title={sourceFile}>
          <span className={styles.fileIcon} aria-hidden="true">CSV</span>
          <span className={styles.filePillLabel}>{sourceFile}</span>
        </div>
      )}
    </section>
  );
}

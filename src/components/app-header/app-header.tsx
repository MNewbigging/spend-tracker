import styles from "./app-header.module.scss";

export function AppHeader() {
  return (
    <header className={styles.topbar}>
      <a className={styles.brand} href="#home" aria-label="Household spending home">
        <span className={styles.brandMark} aria-hidden="true"><span /><span /><span /></span>
        <span>household<span className={styles.brandLight}>ledger</span></span>
      </a>
      <div className={styles.topbarNote}><span className={styles.statusDot} /> Household finances</div>
    </header>
  );
}

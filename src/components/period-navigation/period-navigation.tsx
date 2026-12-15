import styles from "./period-navigation.module.scss";

interface PeriodNavigationProps {
  label: string;
  offset: number;
  onChange: (offset: number) => void;
}

export function PeriodNavigation({ label, offset, onChange }: PeriodNavigationProps) {
  return (
    <section className={styles.periodCard} aria-label="Selected pay period">
      <button className={styles.navButton} aria-label="Previous pay period" onClick={() => onChange(offset - 1)}>‹</button>
      <div className={styles.periodLabel}>
        <span>{offset === 0 ? "Current pay period" : "Pay period"}</span>
        <h2>{label}</h2>
      </div>
      <button className={styles.navButton} aria-label="Next pay period" onClick={() => onChange(offset + 1)}>›</button>
    </section>
  );
}

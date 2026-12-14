import styles from "./csv-column-select.module.scss";

interface CsvColumnSelectProps {
  title: string;
  internalName: string;
  detail: string;
  labels: string[];
  value: number | null;
  emptyLabel?: string;
  onChange: (value: string) => void;
}

export function CsvColumnSelect({ title, internalName, detail, labels, value, emptyLabel = "Select a CSV column", onChange }: CsvColumnSelectProps) {
  return (
    <label className={styles.mappingField}>
      <span className={styles.mappingRole}>APP FIELD</span>
      <span className={styles.mappingName}>{title}</span>
      <span className={styles.mappingDetail}><code>{internalName}</code> · {detail}</span>
      <span className={styles.mappingSourceLabel}>CSV COLUMN</span>
      <select aria-label={`CSV column for ${title}`} value={value ?? ""} onChange={(event) => onChange(event.target.value)}>
        <option value="">{emptyLabel}</option>
        {labels.map((label, index) => <option value={index} key={index}>CSV: {label}</option>)}
      </select>
    </label>
  );
}

import type { CsvColumnMapping, CsvImportDraft } from "../../models/csv-import";
import { CsvColumnSelect } from "../csv-column-select/csv-column-select";
import styles from "./csv-column-mapping.module.scss";

type MappableField = keyof Omit<CsvColumnMapping, "amountMode">;

interface CsvColumnMappingPanelProps {
  draft: CsvImportDraft;
  mapping: CsvColumnMapping;
  hasHeaderRow: boolean;
  error: string;
  isProcessing: boolean;
  onMappingChange: (field: MappableField, value: string) => void;
  onAmountModeChange: (amountMode: CsvColumnMapping["amountMode"]) => void;
  onHeaderRowChange: (hasHeaderRow: boolean) => void;
  onCancel: () => void;
  onContinue: () => void;
}

export function CsvColumnMappingPanel({
  draft,
  mapping,
  hasHeaderRow,
  error,
  isProcessing,
  onMappingChange,
  onAmountModeChange,
  onHeaderRowChange,
  onCancel,
  onContinue,
}: CsvColumnMappingPanelProps) {
  const columnLabels = getColumnLabels(draft, hasHeaderRow);
  const dataRows = getDataRows(draft, hasHeaderRow);

  return (
    <section className={styles.mappingSection}>
      <div className={styles.mappingTitleRow}>
        <h2>Match your columns</h2>
        <span className={styles.fileName}>{draft.sourceFile}</span>
      </div>
      <p className={styles.mappingIntro}>Match each app field to the CSV column that contains its value. The field name and format are shown first; each dropdown lists the columns found in your file.</p>
      <label className={styles.headerRowToggle}>
        <input type="checkbox" checked={hasHeaderRow} onChange={(event) => onHeaderRowChange(event.target.checked)} />
        The first row contains column headings
      </label>

      <div className={styles.mappingFields}>
        <CsvColumnSelect
          title="Transaction date"
          internalName="date"
          detail="Calendar date, normalised to YYYY-MM-DD"
          labels={columnLabels}
          value={mapping.date}
          onChange={(value) => onMappingChange("date", value)}
        />
        <CsvColumnSelect
          title="Transaction description"
          internalName="description"
          detail="Original description text"
          labels={columnLabels}
          value={mapping.description}
          onChange={(value) => onMappingChange("description", value)}
        />
        <label className={styles.amountLayoutField}>
          <span className={styles.mappingRole}>CSV AMOUNT LAYOUT</span>
          <span className={styles.mappingName}>How does your file show amounts?</span>
          <span className={styles.mappingDetail}>Choose one amount column or separate money-out and money-in columns.</span>
          <select value={mapping.amountMode} onChange={(event) => onAmountModeChange(event.target.value as CsvColumnMapping["amountMode"])}>
            <option value="single">One amount column</option>
            <option value="split">Separate debit and credit columns</option>
          </select>
        </label>
        {mapping.amountMode === "single" ? (
          <CsvColumnSelect
            title="Transaction amount"
            internalName="amountPence"
            detail="GBP stored as whole pence (e.g. £12.34 → 1234)"
            labels={columnLabels}
            value={mapping.amount}
            onChange={(value) => onMappingChange("amount", value)}
          />
        ) : (
          <>
            <CsvColumnSelect
              title="Money out / debit"
              internalName="amountPence"
              detail="Mapped to a negative pence amount"
              labels={columnLabels}
              value={mapping.debit}
              emptyLabel="No debit column"
              onChange={(value) => onMappingChange("debit", value)}
            />
            <CsvColumnSelect
              title="Money in / credit"
              internalName="amountPence"
              detail="Mapped to a positive pence amount"
              labels={columnLabels}
              value={mapping.credit}
              emptyLabel="No credit column"
              onChange={(value) => onMappingChange("credit", value)}
            />
          </>
        )}
      </div>

      <div className={styles.csvPreview}>
        <div className={styles.previewHeading}>
          <div><h3>File preview</h3><p>Check that the values line up with your selections.</p></div>
          <span>{dataRows.length} rows</span>
        </div>
        <div className={styles.tableScroll}>
          <table>
            <thead><tr>{columnLabels.map((label, index) => <th scope="col" key={index}>{label}</th>)}</tr></thead>
            <tbody>
              {dataRows.slice(0, 4).map((row, rowIndex) => (
                <tr key={rowIndex}>{columnLabels.map((_, columnIndex) => <td key={columnIndex}>{row[columnIndex] ?? ""}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {error && <p className={styles.errorMessage} role="alert">{error}</p>}
      <div className={styles.mappingActions}>
        <button className={styles.secondaryButton} onClick={onCancel} disabled={isProcessing}>Go back</button>
        <button className={styles.primaryButton} onClick={onContinue} disabled={isProcessing}>{isProcessing ? "Saving import…" : "Save import and start categorising"}</button>
      </div>
    </section>
  );
}

function getColumnLabels(draft: CsvImportDraft, hasHeaderRow: boolean): string[] {
  return hasHeaderRow ? draft.headers : draft.headers.map((_, index) => `Column ${index + 1}`);
}

function getDataRows(draft: CsvImportDraft, hasHeaderRow: boolean): string[][] {
  return draft.allRows.slice(hasHeaderRow ? 1 : 0);
}

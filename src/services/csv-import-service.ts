import type { CsvColumnMapping, CsvImportDraft } from "../models/csv-import";
import type { Transaction } from "../models/transaction";

const dateHeaders = ["date", "transactiondate", "completeddate", "paymentdate", "dateoftransaction", "datedone"];
const descriptionHeaders = ["description", "transactiondescription", "name", "merchant", "payee", "counterparty", "narrative", "details"];
const amountHeaders = ["amount", "amountgbp", "amountpounds", "transactionamount", "value"];
const debitHeaders = ["debit", "debitamount", "paidout", "moneyout", "withdrawal"];
const creditHeaders = ["credit", "creditamount", "paidin", "moneyin", "deposit"];

export class CsvImportService {
  inspectCsv(contents: string, sourceFile: string): CsvImportDraft {
    const rows = parseCsvRows(contents.replace(/^\uFEFF/, ""));
    const allRows = rows.filter((row) => row.some((cell) => cell.trim() !== ""));
    if (!allRows.length || !allRows[0].length) throw new Error("This CSV file is empty.");

    const headers = allRows[0].map((header, index) => header.trim() || `Column ${index + 1}`);
    return {
      sourceFile,
      headers,
      allRows,
      suggestedMapping: suggestMapping(headers),
    };
  }

  createTransactions(
    draft: CsvImportDraft,
    mapping: CsvColumnMapping,
    hasHeaderRow: boolean,
  ): Transaction[] {
    const rows = draft.allRows.slice(hasHeaderRow ? 1 : 0);
    const populatedRows = rows
      .map((row, index) => ({
        row,
        sourceRowNumber: index + (hasHeaderRow ? 2 : 1),
      }))
      .filter(({ row }) => row.some((cell) => cell.trim() !== ""));
    if (!populatedRows.length) throw new Error("No transaction rows were found. Check whether the first row contains headings.");
    if (mapping.date === null || mapping.description === null) {
      throw new Error("Choose the columns that contain the transaction date and description.");
    }
    if (mapping.amountMode === "single" && mapping.amount === null) {
      throw new Error("Choose the column that contains the transaction amount.");
    }
    if (mapping.amountMode === "split" && mapping.debit === null && mapping.credit === null) {
      throw new Error("Choose a debit or credit column, or switch to a single amount column.");
    }

    const transactions: Transaction[] = [];
    const rowErrors: string[] = [];
    populatedRows.forEach(({ row, sourceRowNumber }) => {
      const lineNumber = sourceRowNumber;
      const date = parseDate(row[mapping.date as number]?.trim() ?? "");
      const description = row[mapping.description as number]?.trim() ?? "";
      const amountPence = readAmount(row, mapping);

      if (!date || !description || amountPence === null) {
        const problems = [
          !date ? "date is missing or invalid" : "",
          !description ? "description is missing" : "",
          amountPence === null ? "amount is missing or invalid" : "",
        ].filter(Boolean);
        rowErrors.push(`Row ${lineNumber}: ${problems.join(", " )}.`);
        return;
      }

      transactions.push({
        id: crypto.randomUUID(),
        date,
        description,
        amountPence,
        categoryId: null,
        source: "csv",
        sourceFile: draft.sourceFile,
        importBatchId: null,
        sourceRowNumber,
      });
    });

    if (rowErrors.length) {
      const visibleErrors = rowErrors.slice(0, 5).join(" ");
      const remaining = rowErrors.length > 5 ? ` And ${rowErrors.length - 5} more row(s).` : "";
      throw new Error(`${rowErrors.length} row(s) need attention. ${visibleErrors}${remaining}`);
    }
    return transactions;
  }
}

function parseCsvRows(contents: string): string[][] {
  const delimiter = detectDelimiter(contents);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let insideQuotes = false;

  for (let index = 0; index < contents.length; index += 1) {
    const character = contents[index];
    if (insideQuotes) {
      if (character === '"' && contents[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        insideQuotes = false;
      } else {
        cell += character;
      }
    } else if (character === '"') {
      insideQuotes = true;
    } else if (character === delimiter) {
      row.push(cell);
      cell = "";
    } else if (character === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  if (insideQuotes) throw new Error("This CSV has an unfinished quoted field.");
  if (cell.length || row.length) {
    row.push(cell.replace(/\r$/, ""));
    rows.push(row);
  }
  return rows;
}

function detectDelimiter(contents: string): string {
  const candidates = [",", ";", "\t"];
  const counts = new Map(candidates.map((candidate) => [candidate, 0]));
  let inQuotes = false;
  for (let index = 0; index < contents.length; index += 1) {
    const character = contents[index];
    if (character === '"' && contents[index + 1] === '"' && inQuotes) {
      index += 1;
    } else if (character === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && (character === "\n" || character === "\r")) {
      break;
    } else if (!inQuotes && counts.has(character)) {
      counts.set(character, (counts.get(character) ?? 0) + 1);
    }
  }
  return candidates.reduce((best, candidate) =>
    (counts.get(candidate) ?? 0) > (counts.get(best) ?? 0) ? candidate : best,
  );
}

function normaliseHeader(header: string): string {
  return header.toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
}

function findHeader(headers: string[], aliases: string[]): number | null {
  const index = headers.findIndex((header) => aliases.includes(normaliseHeader(header)));
  return index >= 0 ? index : null;
}

function suggestMapping(headers: string[]): CsvColumnMapping {
  const amount = findHeader(headers, amountHeaders);
  const debit = findHeader(headers, debitHeaders);
  const credit = findHeader(headers, creditHeaders);
  const amountMode = amount !== null || (debit === null && credit === null) ? "single" : "split";
  return {
    date: findHeader(headers, dateHeaders),
    description: findHeader(headers, descriptionHeaders),
    amount,
    debit,
    credit,
    amountMode,
  };
}

function readAmount(row: string[], mapping: CsvColumnMapping): number | null {
  if (mapping.amountMode === "single") {
    return mapping.amount === null ? null : parsePounds(row[mapping.amount] ?? "");
  }

  const debitText = mapping.debit === null ? "" : row[mapping.debit] ?? "";
  const creditText = mapping.credit === null ? "" : row[mapping.credit] ?? "";
  if (!debitText.trim() && !creditText.trim()) return null;
  const debit = debitText.trim() ? parsePounds(debitText) : 0;
  const credit = creditText.trim() ? parsePounds(creditText) : 0;
  if (debit === null || credit === null) return null;
  return Math.abs(credit) - Math.abs(debit);
}

function parsePounds(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parenthesised = /^\(.*\)$/.test(trimmed);
  const cleaned = trimmed.replace(/[£$€,\s]/g, "").replace(/[()]/g, "");
  if (!/^[+-]?\d+(\.\d+)?$/.test(cleaned)) return null;
  const numericValue = Number(cleaned);
  if (!Number.isFinite(numericValue)) return null;
  return Math.round(numericValue * 100) * (parenthesised ? -1 : 1);
}

function parseDate(value: string): string | null {
  const trimmed = value.trim();
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(trimmed);
  if (isoMatch) return makeIsoDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));

  const textMatch = /^(\d{1,2})[\s,.-]+([a-z]{3,9})[\s,.-]+(\d{4})$/i.exec(trimmed);
  if (textMatch) {
    const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const month = monthNames.findIndex((name) => name === textMatch[2].toLowerCase().slice(0, 3)) + 1;
    if (month > 0) return makeIsoDate(Number(textMatch[3]), month, Number(textMatch[1]));
  }

  const ukMatch = /^(\d{1,2})[/ .\-](\d{1,2})[/ .\-](\d{2}|\d{4})$/.exec(trimmed);
  if (!ukMatch) return null;
  const yearValue = Number(ukMatch[3]);
  const year = yearValue < 100 ? (yearValue >= 70 ? 1900 + yearValue : 2000 + yearValue) : yearValue;
  return makeIsoDate(year, Number(ukMatch[2]), Number(ukMatch[1]));
}

function makeIsoDate(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
}

import type { Transaction } from "../models/transaction";
import type { TransactionRepository } from "../repositories/transaction-repository";
import type { AuthService } from "./auth-service";
import type { CategoryService } from "./category-service";
import type { HouseholdSettingsService } from "./household-settings-service";

export interface CategorySpending {
  categoryId: string | null;
  categoryName: string;
  amountPence: number;
  transactionCount: number;
}

export interface HistoryTransaction extends Transaction {
  categoryName: string;
}

export interface HistoryPeriod {
  startDate: string;
  endDate: string;
  label: string;
  transactions: HistoryTransaction[];
  moneyOutPence: number;
  moneyInPence: number;
  categorySpending: CategorySpending[];
}

export class HistoryService {
  constructor(
    private readonly repository: TransactionRepository,
    private readonly auth: AuthService,
    private readonly categories: CategoryService,
    private readonly settings: HouseholdSettingsService,
  ) {}

  async getPeriod(offset = 0, referenceDate = new Date()): Promise<HistoryPeriod> {
    const dates = getPeriodDates(
      referenceDate,
      this.settings.get().spendingPeriodStartDay,
      this.settings.get().spendingPeriodEndDay,
      offset,
    );
    const transactions = await this.repository.getTransactionsForDateRange(
      this.auth.requireUserId(),
      dates.startDate,
      dates.endDate,
    );
    const categoryNames = new Map(this.categories.getAll().map((category) => [category.id, category.name]));
    const historyTransactions = transactions.map((transaction) => ({
      ...transaction,
      categoryName: transaction.categoryId
        ? categoryNames.get(transaction.categoryId) ?? "Unknown category"
        : "Uncategorised",
    }));
    const categoryTotals = new Map<string | null, CategorySpending>();
    let moneyOutPence = 0;
    let moneyInPence = 0;

    transactions.forEach((transaction) => {
      if (transaction.amountPence < 0) {
        const amountPence = Math.abs(transaction.amountPence);
        moneyOutPence += amountPence;
        const existing = categoryTotals.get(transaction.categoryId);
        if (existing) {
          existing.amountPence += amountPence;
          existing.transactionCount += 1;
        } else {
          categoryTotals.set(transaction.categoryId, {
            categoryId: transaction.categoryId,
            categoryName: transaction.categoryId
              ? categoryNames.get(transaction.categoryId) ?? "Unknown category"
              : "Uncategorised",
            amountPence,
            transactionCount: 1,
          });
        }
      } else if (transaction.amountPence > 0) {
        moneyInPence += transaction.amountPence;
      }
    });

    return {
      ...dates,
      transactions: historyTransactions,
      moneyOutPence,
      moneyInPence,
      categorySpending: [...categoryTotals.values()].sort((left, right) => right.amountPence - left.amountPence),
    };
  }
}

function getPeriodDates(referenceDate: Date, startDay: number, endDay: number, offset: number) {
  const startMonthOffset = referenceDate.getDate() < startDay ? -1 : 0;
  const month = referenceDate.getMonth() + startMonthOffset + offset;
  const startMonth = new Date(referenceDate.getFullYear(), month, 1);
  const start = clampDay(startMonth.getFullYear(), startMonth.getMonth(), startDay);
  const endMonthOffset = endDay < startDay ? 1 : 0;
  const endMonth = new Date(startMonth.getFullYear(), startMonth.getMonth() + endMonthOffset, 1);
  const end = clampDay(endMonth.getFullYear(), endMonth.getMonth(), endDay);
  const startDate = toIsoDate(start);
  const endDate = toIsoDate(end);

  return {
    startDate,
    endDate,
    label: formatPeriodLabel(start, end),
  };
}

function clampDay(year: number, month: number, day: number): Date {
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(day, lastDay));
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear().toString().padStart(4, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatPeriodLabel(start: Date, end: Date): string {
  const sameYear = start.getFullYear() === end.getFullYear();
  const dateFormatter = new Intl.DateTimeFormat("en-GB", sameYear
    ? { day: "numeric", month: "short" }
    : { day: "numeric", month: "short", year: "numeric" });
  const endLabel = sameYear
    ? `${dateFormatter.format(end)} ${end.getFullYear()}`
    : dateFormatter.format(end);
  return `${dateFormatter.format(start)} – ${endLabel}`;
}

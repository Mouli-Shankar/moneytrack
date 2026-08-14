import type { Transaction, Category } from '../types/transaction';

// ─── Date helpers ─────────────────────────────────────────────────────────────

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getTodayString(): string {
  return toDateString(new Date());
}

// ─── Filter helpers ───────────────────────────────────────────────────────────

export function getTodayTransactions(transactions: Transaction[]): Transaction[] {
  const today = getTodayString();
  return transactions.filter((t) => t.date === today);
}

export function getMonthlyTransactions(
  transactions: Transaction[],
  year: number,
  month: number // 0-indexed
): Transaction[] {
  return transactions.filter((t) => {
    const d = new Date(t.date + 'T00:00:00');
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

export function getYearlyTransactions(
  transactions: Transaction[],
  year: number
): Transaction[] {
  return transactions.filter((t) => {
    const d = new Date(t.date + 'T00:00:00');
    return d.getFullYear() === year;
  });
}

// ─── Core calculations ────────────────────────────────────────────────────────

export function calculateIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function calculateExpenses(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function calculateSavings(transactions: Transaction[]): number {
  return calculateIncome(transactions) - calculateExpenses(transactions);
}

export function calculateSavingsPercentage(transactions: Transaction[]): number {
  const income = calculateIncome(transactions);
  if (income === 0) return 0;
  return ((income - calculateExpenses(transactions)) / income) * 100;
}

// ─── Daily aggregation ────────────────────────────────────────────────────────

export interface DailyExpense {
  day: number; // 1-31
  date: string; // YYYY-MM-DD
  amount: number;
}

export function getDailyExpenses(
  transactions: Transaction[],
  year: number,
  month: number // 0-indexed
): DailyExpense[] {
  const monthlyTx = getMonthlyTransactions(transactions, year, month);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const result: DailyExpense[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayExpenses = monthlyTx
      .filter((t) => t.type === 'EXPENSE' && t.date === dateStr)
      .reduce((sum, t) => sum + t.amount, 0);
    result.push({ day, date: dateStr, amount: dayExpenses });
  }

  return result;
}

// ─── Category aggregation ────────────────────────────────────────────────────

export interface CategoryExpense {
  category: Category;
  amount: number;
}

export function getCategoryExpenses(transactions: Transaction[]): CategoryExpense[] {
  const expenses = transactions.filter((t) => t.type === 'EXPENSE');
  const map: Partial<Record<Category, number>> = {};

  for (const t of expenses) {
    map[t.category] = (map[t.category] ?? 0) + t.amount;
  }

  return Object.entries(map)
    .map(([category, amount]) => ({ category: category as Category, amount: amount ?? 0 }))
    .sort((a, b) => b.amount - a.amount);
}

// ─── Monthly summary ─────────────────────────────────────────────────────────

export interface MonthlySummary {
  month: number; // 0-indexed
  monthName: string;
  income: number;
  expenses: number;
  savings: number;
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function getMonthlySummary(
  transactions: Transaction[],
  year: number
): MonthlySummary[] {
  return MONTH_NAMES.map((monthName, month) => {
    const tx = getMonthlyTransactions(transactions, year, month);
    const income = calculateIncome(tx);
    const expenses = calculateExpenses(tx);
    return { month, monthName, income, expenses, savings: income - expenses };
  });
}

// ─── Yearly summary ──────────────────────────────────────────────────────────

export interface YearlySummary {
  totalIncome: number;
  totalExpenses: number;
  totalSavings: number;
  avgMonthlyExpense: number;
}

export function getYearlySummary(
  transactions: Transaction[],
  year: number
): YearlySummary {
  const yearlyTx = getYearlyTransactions(transactions, year);
  const totalIncome = calculateIncome(yearlyTx);
  const totalExpenses = calculateExpenses(yearlyTx);
  const totalSavings = totalIncome - totalExpenses;
  // Average across months that had at least some transactions
  const monthly = getMonthlySummary(transactions, year);
  const activeMonths = monthly.filter((m) => m.income > 0 || m.expenses > 0).length;
  const avgMonthlyExpense = activeMonths > 0 ? totalExpenses / activeMonths : 0;
  return { totalIncome, totalExpenses, totalSavings, avgMonthlyExpense };
}

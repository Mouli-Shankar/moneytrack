import { describe, it, expect } from 'vitest';
import type { Transaction } from '../types/transaction';
import {
  calculateIncome,
  calculateExpenses,
  calculateSavings,
  calculateSavingsPercentage,
  getMonthlySummary,
  getYearlySummary,
  getCategoryExpenses,
  getTodayTransactions,
  getMonthlyTransactions,
  getYearlyTransactions,
} from './calculations';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const makeTransaction = (
  overrides: Partial<Transaction>
): Transaction => ({
  id: '1',
  type: 'INCOME',
  amount: 1000,
  category: 'Salary',
  date: '2026-08-01',
  description: 'Test',
  createdAt: new Date().toISOString(),
  ...overrides,
});

const transactions: Transaction[] = [
  makeTransaction({ id: '1', type: 'INCOME', amount: 50000, category: 'Salary', date: '2026-08-01' }),
  makeTransaction({ id: '2', type: 'INCOME', amount: 10000, category: 'Freelance', date: '2026-08-15' }),
  makeTransaction({ id: '3', type: 'EXPENSE', amount: 15000, category: 'Rent', date: '2026-08-05' }),
  makeTransaction({ id: '4', type: 'EXPENSE', amount: 3000, category: 'Food', date: '2026-08-10' }),
  makeTransaction({ id: '5', type: 'EXPENSE', amount: 2000, category: 'Transport', date: '2026-08-20' }),
  makeTransaction({ id: '6', type: 'INCOME', amount: 50000, category: 'Salary', date: '2026-07-01' }),
  makeTransaction({ id: '7', type: 'EXPENSE', amount: 20000, category: 'Rent', date: '2026-07-05' }),
];

// ─── Income / Expense / Savings ───────────────────────────────────────────────

describe('calculateIncome', () => {
  it('sums only INCOME transactions', () => {
    expect(calculateIncome(transactions)).toBe(110000);
  });

  it('returns 0 for empty list', () => {
    expect(calculateIncome([])).toBe(0);
  });

  it('returns 0 when only expenses', () => {
    const only = transactions.filter((t) => t.type === 'EXPENSE');
    expect(calculateIncome(only)).toBe(0);
  });
});

describe('calculateExpenses', () => {
  it('sums only EXPENSE transactions', () => {
    expect(calculateExpenses(transactions)).toBe(40000);
  });

  it('returns 0 for empty list', () => {
    expect(calculateExpenses([])).toBe(0);
  });

  it('returns 0 when only income', () => {
    const only = transactions.filter((t) => t.type === 'INCOME');
    expect(calculateExpenses(only)).toBe(0);
  });
});

describe('calculateSavings', () => {
  it('returns income minus expenses', () => {
    expect(calculateSavings(transactions)).toBe(70000);
  });

  it('returns 0 for empty list', () => {
    expect(calculateSavings([])).toBe(0);
  });

  it('returns negative when expenses exceed income', () => {
    const tx = [
      makeTransaction({ id: 'a', type: 'INCOME', amount: 1000 }),
      makeTransaction({ id: 'b', type: 'EXPENSE', amount: 2000 }),
    ];
    expect(calculateSavings(tx)).toBe(-1000);
  });
});

describe('calculateSavingsPercentage', () => {
  it('returns correct percentage', () => {
    // income=110000, expenses=40000, savings=70000 → 63.63...%
    const pct = calculateSavingsPercentage(transactions);
    expect(pct).toBeCloseTo(63.636, 2);
  });

  it('returns 0 when income is 0', () => {
    const only = transactions.filter((t) => t.type === 'EXPENSE');
    expect(calculateSavingsPercentage(only)).toBe(0);
  });

  it('returns 0 for empty list', () => {
    expect(calculateSavingsPercentage([])).toBe(0);
  });

  it('returns 100 when no expenses', () => {
    const only = transactions.filter((t) => t.type === 'INCOME');
    expect(calculateSavingsPercentage(only)).toBe(100);
  });
});

// ─── Filtering helpers ────────────────────────────────────────────────────────

describe('getMonthlyTransactions', () => {
  it('filters by year and month (0-indexed)', () => {
    const aug = getMonthlyTransactions(transactions, 2026, 7); // August
    expect(aug).toHaveLength(5);
  });

  it('returns empty array when no transactions in month', () => {
    const jan = getMonthlyTransactions(transactions, 2026, 0);
    expect(jan).toHaveLength(0);
  });
});

describe('getYearlyTransactions', () => {
  it('filters by year', () => {
    const y2026 = getYearlyTransactions(transactions, 2026);
    expect(y2026).toHaveLength(7);
  });

  it('returns empty for years with no transactions', () => {
    const y2020 = getYearlyTransactions(transactions, 2020);
    expect(y2020).toHaveLength(0);
  });
});

describe('getTodayTransactions', () => {
  it('returns empty array when nothing matches today', () => {
    // Our fixture dates are 2026-08 which may or may not be today
    const today = new Date().toISOString().slice(0, 10);
    const todayTx = getTodayTransactions(transactions);
    const expected = transactions.filter((t) => t.date === today);
    expect(todayTx).toHaveLength(expected.length);
  });
});

// ─── Monthly summary ──────────────────────────────────────────────────────────

describe('getMonthlySummary', () => {
  it('returns 12 months', () => {
    const summary = getMonthlySummary(transactions, 2026);
    expect(summary).toHaveLength(12);
  });

  it('calculates August correctly', () => {
    const summary = getMonthlySummary(transactions, 2026);
    const aug = summary[7]; // index 7 = August
    expect(aug.income).toBe(60000);
    expect(aug.expenses).toBe(20000);
    expect(aug.savings).toBe(40000);
  });

  it('calculates July correctly', () => {
    const summary = getMonthlySummary(transactions, 2026);
    const jul = summary[6];
    expect(jul.income).toBe(50000);
    expect(jul.expenses).toBe(20000);
    expect(jul.savings).toBe(30000);
  });

  it('months with no data are all zero', () => {
    const summary = getMonthlySummary(transactions, 2026);
    const jan = summary[0];
    expect(jan.income).toBe(0);
    expect(jan.expenses).toBe(0);
    expect(jan.savings).toBe(0);
  });
});

// ─── Yearly summary ───────────────────────────────────────────────────────────

describe('getYearlySummary', () => {
  it('returns correct totals', () => {
    const summary = getYearlySummary(transactions, 2026);
    expect(summary.totalIncome).toBe(110000);
    expect(summary.totalExpenses).toBe(40000);
    expect(summary.totalSavings).toBe(70000);
  });

  it('averages monthly expense across active months', () => {
    const summary = getYearlySummary(transactions, 2026);
    // 2 active months (Jul, Aug), total expenses = 40000 → avg = 20000
    expect(summary.avgMonthlyExpense).toBe(20000);
  });

  it('returns zeros for year with no data', () => {
    const summary = getYearlySummary(transactions, 2020);
    expect(summary.totalIncome).toBe(0);
    expect(summary.totalExpenses).toBe(0);
    expect(summary.totalSavings).toBe(0);
    expect(summary.avgMonthlyExpense).toBe(0);
  });
});

// ─── Category aggregation ────────────────────────────────────────────────────

describe('getCategoryExpenses', () => {
  it('aggregates expenses by category', () => {
    const result = getCategoryExpenses(transactions);
    const rent = result.find((r) => r.category === 'Rent');
    const food = result.find((r) => r.category === 'Food');
    const transport = result.find((r) => r.category === 'Transport');
    expect(rent?.amount).toBe(35000);
    expect(food?.amount).toBe(3000);
    expect(transport?.amount).toBe(2000);
  });

  it('excludes income transactions', () => {
    const result = getCategoryExpenses(transactions);
    const salary = result.find((r) => r.category === 'Salary');
    expect(salary).toBeUndefined();
  });

  it('returns empty array when no expenses', () => {
    const only = transactions.filter((t) => t.type === 'INCOME');
    expect(getCategoryExpenses(only)).toHaveLength(0);
  });

  it('sorts by amount descending', () => {
    const result = getCategoryExpenses(transactions);
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].amount).toBeGreaterThanOrEqual(result[i + 1].amount);
    }
  });
});

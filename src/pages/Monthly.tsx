import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import type { Transaction } from '../types/transaction';
import { CATEGORY_COLORS } from '../types/transaction';
import {
  getMonthlyTransactions,
  calculateIncome,
  calculateExpenses,
  calculateSavings,
  calculateSavingsPercentage,
  getDailyExpenses,
  getCategoryExpenses,
} from '../utils/calculations';
import { formatCurrency, formatCurrencyCompact } from '../utils/currency';
import SummaryCard from '../components/SummaryCard';
import EmptyState from '../components/EmptyState';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Recharts ValueType includes arrays; we safely coerce to number for display
function fmtTooltip(value: unknown): string {
  return formatCurrency(typeof value === 'number' ? value : 0);
}

const TOOLTIP_STYLE = {
  backgroundColor: '#1f2937',
  border: 'none',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#f9fafb',
};

interface MonthlyProps {
  transactions: Transaction[];
  year: number;
  month: number; // 0-indexed
  onChangeMonth: (year: number, month: number) => void;
}

export default function Monthly({ transactions, year, month, onChangeMonth }: MonthlyProps) {
  const monthlyTx = getMonthlyTransactions(transactions, year, month);

  const income    = calculateIncome(monthlyTx);
  const expenses  = calculateExpenses(monthlyTx);
  const savings   = calculateSavings(monthlyTx);
  const savingsPct = calculateSavingsPercentage(monthlyTx);

  const dailyData  = getDailyExpenses(transactions, year, month);
  const barData    = dailyData
    .filter((d) => d.amount > 0)
    .map((d) => ({ label: String(d.day), amount: d.amount }));

  const categoryData = getCategoryExpenses(monthlyTx);

  function prevMonth() {
    month === 0 ? onChangeMonth(year - 1, 11) : onChangeMonth(year, month - 1);
  }
  function nextMonth() {
    month === 11 ? onChangeMonth(year + 1, 0) : onChangeMonth(year, month + 1);
  }

  return (
    <div className="flex flex-col gap-6">

      {/* ── Month nav ──────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <button onClick={prevMonth}
          className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          aria-label="Previous month">
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          {MONTH_NAMES[month]} {year}
        </h2>
        <button onClick={nextMonth}
          className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          aria-label="Next month">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* ── Summary cards ──────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <SummaryCard title="Income"  amount={income}   icon={<TrendingUp size={18} />}  colorClass="text-emerald-600 dark:text-emerald-400" />
        <SummaryCard title="Expenses" amount={expenses} icon={<TrendingDown size={18} />} colorClass="text-red-500 dark:text-red-400" />
        <SummaryCard title="Savings" amount={savings}  icon={<PiggyBank size={18} />}
          colorClass={savings >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-500 dark:text-orange-400'} />
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 flex flex-col gap-3">
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Savings %</span>
          <p className={`text-2xl font-bold ${savingsPct >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-500'}`}>
            {savingsPct.toFixed(1)}%
          </p>
        </div>
      </div>

      {monthlyTx.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <EmptyState message="No transactions this month" />
        </div>
      ) : (
        <>
          {/* ── Daily Spending bar chart ───────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Daily Spending</h3>
            {barData.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No expenses this month</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={formatCurrencyCompact} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={56} />
                  <Tooltip
                    formatter={(v) => [fmtTooltip(v), 'Expenses']}
                    labelFormatter={(l) => `Day ${l}`}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* ── Expense by Category donut ─────────────────── */}
          {categoryData.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Expenses by Category</h3>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category"
                    cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {categoryData.map((entry) => (
                      <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] ?? '#6b7280'} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => [fmtTooltip(v), 'Amount']}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Legend formatter={(val) => <span style={{ fontSize: 12 }}>{val}</span>} />
                </PieChart>
              </ResponsiveContainer>

              {/* Category list */}
              <div className="mt-3 flex flex-col gap-1.5">
                {categoryData.map((entry) => {
                  const pct = expenses > 0 ? (entry.amount / expenses) * 100 : 0;
                  return (
                    <div key={entry.category} className="flex items-center gap-2 text-sm">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[entry.category] ?? '#6b7280' }} />
                      <span className="flex-1 text-gray-700 dark:text-gray-300">{entry.category}</span>
                      <span className="text-gray-400 dark:text-gray-500 text-xs">{pct.toFixed(1)}%</span>
                      <span className="font-medium text-gray-900 dark:text-white w-24 text-right">
                        {formatCurrency(entry.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, PiggyBank, BarChart3 } from 'lucide-react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import type { Transaction } from '../types/transaction';
import { getMonthlySummary, getYearlySummary } from '../utils/calculations';
import { formatCurrency, formatCurrencyCompact } from '../utils/currency';
import SummaryCard from '../components/SummaryCard';
import EmptyState from '../components/EmptyState';

// Safely coerce Recharts ValueType (which can be array) to number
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

interface YearlyProps {
  transactions: Transaction[];
  year: number;
  onChangeYear: (year: number) => void;
}

export default function Yearly({ transactions, year, onChangeYear }: YearlyProps) {
  const summary  = getYearlySummary(transactions, year);
  const monthly  = getMonthlySummary(transactions, year);
  const hasData  = monthly.some((m) => m.income > 0 || m.expenses > 0);

  const chartData = monthly.map((m) => ({
    month: m.monthName,
    Income:   m.income,
    Expenses: m.expenses,
    Savings:  m.savings,
  }));

  return (
    <div className="flex flex-col gap-6">

      {/* ── Year nav ──────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <button onClick={() => onChangeYear(year - 1)}
          className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          aria-label="Previous year">
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">{year}</h2>
        <button onClick={() => onChangeYear(year + 1)}
          className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          aria-label="Next year">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* ── Summary cards ─────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <SummaryCard title="Total Income"   amount={summary.totalIncome}      icon={<TrendingUp size={18} />}   colorClass="text-emerald-600 dark:text-emerald-400" />
        <SummaryCard title="Total Expenses" amount={summary.totalExpenses}    icon={<TrendingDown size={18} />} colorClass="text-red-500 dark:text-red-400" />
        <SummaryCard title="Total Savings"  amount={summary.totalSavings}     icon={<PiggyBank size={18} />}
          colorClass={summary.totalSavings >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-500 dark:text-orange-400'} />
        <SummaryCard title="Avg Monthly Exp" amount={summary.avgMonthlyExpense} icon={<BarChart3 size={18} />}   colorClass="text-violet-600 dark:text-violet-400" />
      </div>

      {!hasData ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <EmptyState message={`No transactions in ${year}`} />
        </div>
      ) : (
        <>
          {/* ── Monthly breakdown table ───────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Monthly Breakdown</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                    <th className="px-4 sm:px-5 py-3 text-left font-medium">Month</th>
                    <th className="px-4 sm:px-5 py-3 text-right font-medium">Income</th>
                    <th className="px-4 sm:px-5 py-3 text-right font-medium">Expenses</th>
                    <th className="px-4 sm:px-5 py-3 text-right font-medium">Savings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
                  {monthly.map((m) => {
                    const empty = m.income === 0 && m.expenses === 0;
                    return (
                      <tr key={m.month}
                        className={`transition-colors ${empty
                          ? 'text-gray-300 dark:text-gray-600'
                          : 'text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700/30'}`}>
                        <td className="px-4 sm:px-5 py-3 font-medium">{m.monthName}</td>
                        <td className="px-4 sm:px-5 py-3 text-right text-emerald-600 dark:text-emerald-400">
                          {m.income > 0 ? formatCurrency(m.income) : '—'}
                        </td>
                        <td className="px-4 sm:px-5 py-3 text-right text-red-500 dark:text-red-400">
                          {m.expenses > 0 ? formatCurrency(m.expenses) : '—'}
                        </td>
                        <td className={`px-4 sm:px-5 py-3 text-right font-medium ${
                          m.savings > 0 ? 'text-indigo-600 dark:text-indigo-400'
                            : m.savings < 0 ? 'text-orange-500 dark:text-orange-400' : ''}`}>
                          {!empty ? formatCurrency(m.savings) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-50 dark:bg-gray-800/60 border-t border-gray-200 dark:border-gray-700 font-semibold text-gray-900 dark:text-white">
                    <td className="px-4 sm:px-5 py-3">Total</td>
                    <td className="px-4 sm:px-5 py-3 text-right text-emerald-600 dark:text-emerald-400">{formatCurrency(summary.totalIncome)}</td>
                    <td className="px-4 sm:px-5 py-3 text-right text-red-500 dark:text-red-400">{formatCurrency(summary.totalExpenses)}</td>
                    <td className={`px-4 sm:px-5 py-3 text-right ${summary.totalSavings >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-500 dark:text-orange-400'}`}>
                      {formatCurrency(summary.totalSavings)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* ── Income vs Expenses chart ───────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Monthly Income vs Expenses</h3>
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={formatCurrencyCompact} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={56} />
                <Tooltip
                  formatter={(v, name) => [fmtTooltip(v), name]}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Income"   fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={32} />
                <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* ── Monthly Savings line chart ─────────────────── */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">Monthly Savings</h3>
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={formatCurrencyCompact} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={56} />
                <Tooltip
                  formatter={(v) => [fmtTooltip(v), 'Savings']}
                  contentStyle={TOOLTIP_STYLE}
                />
                <Line type="monotone" dataKey="Savings" stroke="#6366f1" strokeWidth={2.5}
                  dot={{ r: 3, fill: '#6366f1' }} activeDot={{ r: 5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

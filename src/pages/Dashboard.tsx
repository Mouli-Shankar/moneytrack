import { TrendingUp, TrendingDown, Wallet, ArrowRight, PiggyBank } from 'lucide-react';
import type { Transaction } from '../types/transaction';
import {
  getTodayTransactions,
  getMonthlyTransactions,
  calculateIncome,
  calculateExpenses,
  calculateSavings,
  calculateSavingsPercentage,
} from '../utils/calculations';
import { formatCurrency } from '../utils/currency';
import SummaryCard from '../components/SummaryCard';
import TransactionItem from '../components/TransactionItem';

interface DashboardProps {
  transactions: Transaction[];
  onAddTransaction: () => void;
  onEditTransaction: (t: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onNavigateToTransactions: () => void;
}

export default function Dashboard({
  transactions,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onNavigateToTransactions,
}: DashboardProps) {
  const now = new Date();
  const todayTx = getTodayTransactions(transactions);
  const monthlyTx = getMonthlyTransactions(transactions, now.getFullYear(), now.getMonth());

  const todayIncome = calculateIncome(todayTx);
  const todayExpenses = calculateExpenses(todayTx);
  const todayBalance = todayIncome - todayExpenses;

  const monthlyIncome = calculateIncome(monthlyTx);
  const monthlyExpenses = calculateExpenses(monthlyTx);
  const monthlySavings = calculateSavings(monthlyTx);
  const savingsPct = calculateSavingsPercentage(monthlyTx);

  const recentTx = [...transactions]
    .sort((a, b) => {
      const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    })
    .slice(0, 5);

  const monthName = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  // formatCurrency used for savings % subtitle
  const savingsSubtitle = `${formatCurrency(monthlySavings)} saved`;

  return (
    <div className="flex flex-col gap-6">
      {/* ── Today ──────────────────────────────────────────── */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
          Today
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SummaryCard
            title="Income"
            amount={todayIncome}
            icon={<TrendingUp size={18} />}
            colorClass="text-emerald-600 dark:text-emerald-400"
          />
          <SummaryCard
            title="Expenses"
            amount={todayExpenses}
            icon={<TrendingDown size={18} />}
            colorClass="text-red-500 dark:text-red-400"
          />
          <SummaryCard
            title="Balance"
            amount={todayBalance}
            icon={<Wallet size={18} />}
            colorClass={todayBalance >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-500 dark:text-orange-400'}
          />
        </div>
      </section>

      {/* ── This Month ─────────────────────────────────────── */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">
          {monthName}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SummaryCard
            title="Income"
            amount={monthlyIncome}
            icon={<TrendingUp size={18} />}
            colorClass="text-emerald-600 dark:text-emerald-400"
          />
          <SummaryCard
            title="Expenses"
            amount={monthlyExpenses}
            icon={<TrendingDown size={18} />}
            colorClass="text-red-500 dark:text-red-400"
          />
          <SummaryCard
            title="Savings"
            amount={monthlySavings}
            icon={<PiggyBank size={18} />}
            colorClass={monthlySavings >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-500 dark:text-orange-400'}
            subtitle={savingsSubtitle}
          />
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Savings %</span>
            </div>
            <div>
              <p className={`text-2xl font-bold ${savingsPct >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-orange-500'}`}>
                {savingsPct.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">of monthly income</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Recent Transactions ────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            Recent Transactions
          </h2>
          {recentTx.length > 0 && (
            <button
              onClick={onNavigateToTransactions}
              className="flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all <ArrowRight size={12} />
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700/60">
          {recentTx.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-gray-400 dark:text-gray-500">
              <PiggyBank size={40} className="opacity-40" />
              <p className="text-sm font-medium">No transactions yet</p>
              <button
                onClick={onAddTransaction}
                className="mt-1 px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                + Add Transaction
              </button>
            </div>
          ) : (
            recentTx.map((t) => (
              <TransactionItem
                key={t.id}
                transaction={t}
                onEdit={onEditTransaction}
                onDelete={onDeleteTransaction}
              />
            ))
          )}
        </div>

        {recentTx.length > 0 && (
          <button
            onClick={onNavigateToTransactions}
            className="mt-3 w-full py-2.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
          >
            View all transactions
          </button>
        )}
      </section>
    </div>
  );
}

import { Sun, Moon, TrendingUp, Plus } from 'lucide-react';
import type { Page } from './Sidebar';

const PAGE_TITLES: Record<Page, string> = {
  dashboard: 'Dashboard',
  transactions: 'Transactions',
  monthly: 'Monthly View',
  yearly: 'Yearly View',
};

interface HeaderProps {
  currentPage: Page;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAddTransaction: () => void;
}

export default function Header({ currentPage, theme, onToggleTheme, onAddTransaction }: HeaderProps) {
  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 sm:px-6 gap-3">
      {/* Mobile logo */}
      <div className="flex items-center gap-2 md:hidden">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
          <TrendingUp size={14} className="text-white" />
        </div>
        <span className="text-sm font-bold text-gray-900 dark:text-white">MoneyTrack</span>
      </div>

      {/* Page title – desktop */}
      <h1 className="hidden md:block text-lg font-semibold text-gray-900 dark:text-white">
        {PAGE_TITLES[currentPage]}
      </h1>

      <div className="flex items-center gap-2 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Add transaction */}
        <button
          onClick={onAddTransaction}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          aria-label="Add transaction"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
}

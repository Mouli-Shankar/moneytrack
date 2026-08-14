import type { ReactNode } from 'react';
import { formatCurrency } from '../utils/currency';

interface SummaryCardProps {
  title: string;
  amount: number;
  icon: ReactNode;
  colorClass: string; // Tailwind text color class
  subtitle?: string;
}

export default function SummaryCard({ title, amount, icon, colorClass, subtitle }: SummaryCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</span>
        <span className={`${colorClass}`}>{icon}</span>
      </div>
      <div>
        <p className={`text-2xl font-bold ${colorClass}`}>{formatCurrency(amount)}</p>
        {subtitle && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

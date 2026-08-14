import { PiggyBank } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
  onAdd?: () => void;
}

export default function EmptyState({
  message = 'No transactions yet',
  onAdd,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-gray-400 dark:text-gray-500">
      <PiggyBank size={48} className="opacity-40" />
      <p className="text-base font-medium">{message}</p>
      {onAdd && (
        <button
          onClick={onAdd}
          className="mt-2 px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + Add Transaction
        </button>
      )}
    </div>
  );
}

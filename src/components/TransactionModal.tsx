import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Transaction, TransactionFormData, Category } from '../types/transaction';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../types/transaction';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Transaction, 'id' | 'createdAt'>) => void;
  editTransaction?: Transaction | null;
}

const defaultForm: TransactionFormData = {
  type: 'EXPENSE',
  amount: '',
  category: '',
  date: new Date().toISOString().slice(0, 10),
  description: '',
  notes: '',
};

export default function TransactionModal({
  isOpen,
  onClose,
  onSave,
  editTransaction,
}: TransactionModalProps) {
  const [form, setForm] = useState<TransactionFormData>(defaultForm);
  const [errors, setErrors] = useState<Partial<Record<keyof TransactionFormData, string>>>({});
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editTransaction) {
        setForm({
          type: editTransaction.type,
          amount: String(editTransaction.amount),
          category: editTransaction.category,
          date: editTransaction.date,
          description: editTransaction.description,
          notes: editTransaction.notes ?? '',
        });
      } else {
        setForm({ ...defaultForm, date: new Date().toISOString().slice(0, 10) });
      }
      setErrors({});
      setTimeout(() => firstInputRef.current?.focus(), 50);
    }
  }, [isOpen, editTransaction]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  function validate(): boolean {
    const newErrors: Partial<Record<keyof TransactionFormData, string>> = {};
    if (!form.amount || isNaN(Number(form.amount))) {
      newErrors.amount = 'Amount is required';
    } else if (Number(form.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than zero';
    }
    if (!form.date) newErrors.date = 'Date is required';
    if (!form.category) newErrors.category = 'Category is required';
    if (!form.description.trim()) newErrors.description = 'Description is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      type: form.type,
      amount: Math.abs(Number(form.amount)),
      category: form.category as Category,
      date: form.date,
      description: form.description.trim(),
      notes: form.notes.trim() || undefined,
    });
  }

  const categories = form.type === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Transaction form"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative w-full sm:max-w-lg bg-white dark:bg-gray-900 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[95dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {editTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:text-white dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {/* Type toggle */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Type
            </label>
            <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              {(['INCOME', 'EXPENSE'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setForm((f) => ({ ...f, type, category: '' }));
                    setErrors((e) => ({ ...e, category: undefined }));
                  }}
                  className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                    form.type === type
                      ? type === 'INCOME'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-red-500 text-white'
                      : 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {type === 'INCOME' ? '+ Income' : '− Expense'}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Amount (₹)
            </label>
            <input
              ref={firstInputRef}
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-lg border text-gray-900 dark:text-white bg-white dark:bg-gray-800 text-sm
                focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors
                ${errors.amount ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}
            />
            {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Category
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category }))}
              className={`w-full px-3 py-2.5 rounded-lg border text-gray-900 dark:text-white bg-white dark:bg-gray-800 text-sm
                focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors
                ${errors.category ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
          </div>

          {/* Date */}
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Date
            </label>
            <input
              id="date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-lg border text-gray-900 dark:text-white bg-white dark:bg-gray-800 text-sm
                focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors
                ${errors.date ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}
            />
            {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Description
            </label>
            <input
              id="description"
              type="text"
              placeholder="e.g. Monthly salary"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={`w-full px-3 py-2.5 rounded-lg border text-gray-900 dark:text-white bg-white dark:bg-gray-800 text-sm
                focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors
                ${errors.description ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'}`}
            />
            {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Notes <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="notes"
              rows={2}
              placeholder="Additional details..."
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white
                bg-white dark:bg-gray-800 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-sm font-medium rounded-lg border border-gray-200 dark:border-gray-700
                text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
            >
              {editTransaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

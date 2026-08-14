export type TransactionType = 'INCOME' | 'EXPENSE';

export type IncomeCategory = 'Salary' | 'Freelance' | 'Bonus' | 'Other';
export type ExpenseCategory =
  | 'Food'
  | 'Groceries'
  | 'Transport'
  | 'Rent'
  | 'Utilities'
  | 'Shopping'
  | 'Entertainment'
  | 'Healthcare'
  | 'Travel'
  | 'Other';

export type Category = IncomeCategory | ExpenseCategory;

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // always positive
  category: Category;
  date: string; // ISO date string YYYY-MM-DD
  description: string;
  notes?: string;
  createdAt: string; // ISO datetime string
}

export interface TransactionFormData {
  type: TransactionType;
  amount: string;
  category: Category | '';
  date: string;
  description: string;
  notes: string;
}

export const INCOME_CATEGORIES: IncomeCategory[] = ['Salary', 'Freelance', 'Bonus', 'Other'];
export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Groceries',
  'Transport',
  'Rent',
  'Utilities',
  'Shopping',
  'Entertainment',
  'Healthcare',
  'Travel',
  'Other',
];

export const CATEGORY_COLORS: Record<string, string> = {
  Salary: '#6366f1',
  Freelance: '#8b5cf6',
  Bonus: '#a78bfa',
  Food: '#f59e0b',
  Groceries: '#10b981',
  Transport: '#3b82f6',
  Rent: '#ef4444',
  Utilities: '#f97316',
  Shopping: '#ec4899',
  Entertainment: '#14b8a6',
  Healthcare: '#06b6d4',
  Travel: '#84cc16',
  Other: '#6b7280',
};

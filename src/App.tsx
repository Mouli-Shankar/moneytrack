import { useState, useCallback, useEffect } from 'react';
import { nanoid } from 'nanoid';
import type { Transaction } from './types/transaction';
import { getTransactions, saveTransactions, getTheme, saveTheme } from './utils/storage';
import Header from './components/Header';
import Sidebar, { BottomNav } from './components/Sidebar';
import type { Page } from './components/Sidebar';
import TransactionModal from './components/TransactionModal';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Monthly from './pages/Monthly';
import Yearly from './pages/Yearly';

export default function App() {
  // ── Theme ──────────────────────────────────────────────
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getTheme());

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  // ── Transactions ───────────────────────────────────────
  const [transactions, setTransactions] = useState<Transaction[]>(() => getTransactions());

  function persistTransactions(updated: Transaction[]) {
    setTransactions(updated);
    saveTransactions(updated);
  }

  // ── Navigation ────────────────────────────────────────
  const [page, setPage] = useState<Page>('dashboard');

  // ── Monthly / Yearly nav state ────────────────────────
  const now = new Date();
  const [monthYear, setMonthYear] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  // ── Modal ─────────────────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  function openAddModal() {
    setEditingTransaction(null);
    setModalOpen(true);
  }

  function openEditModal(t: Transaction) {
    setEditingTransaction(t);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingTransaction(null);
  }

  // ── Toast ─────────────────────────────────────────────
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
  }

  // ── CRUD ──────────────────────────────────────────────
  const handleSave = useCallback(
    (data: Omit<Transaction, 'id' | 'createdAt'>) => {
      if (editingTransaction) {
        // Edit
        const updated = transactions.map((t) =>
          t.id === editingTransaction.id
            ? { ...t, ...data }
            : t
        );
        persistTransactions(updated);
        showToast('Transaction updated');
      } else {
        // Add
        const newTx: Transaction = {
          id: nanoid(),
          createdAt: new Date().toISOString(),
          ...data,
        };
        persistTransactions([newTx, ...transactions]);
        showToast('Transaction added');
      }
      closeModal();
    },
    [editingTransaction, transactions]
  );

  const handleDelete = useCallback(
    (id: string) => {
      persistTransactions(transactions.filter((t) => t.id !== id));
      showToast('Transaction deleted');
    },
    [transactions]
  );

  // ── Render ────────────────────────────────────────────
  function renderPage() {
    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            transactions={transactions}
            onAddTransaction={openAddModal}
            onEditTransaction={openEditModal}
            onDeleteTransaction={handleDelete}
            onNavigateToTransactions={() => setPage('transactions')}
          />
        );
      case 'transactions':
        return (
          <Transactions
            transactions={transactions}
            onAddTransaction={openAddModal}
            onEditTransaction={openEditModal}
            onDeleteTransaction={handleDelete}
          />
        );
      case 'monthly':
        return (
          <Monthly
            transactions={transactions}
            year={monthYear.year}
            month={monthYear.month}
            onChangeMonth={(y, m) => setMonthYear({ year: y, month: m })}
          />
        );
      case 'yearly':
        return (
          <Yearly
            transactions={transactions}
            year={selectedYear}
            onChangeYear={setSelectedYear}
          />
        );
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white">
      <div className="flex min-h-screen">
        {/* Sidebar – desktop only */}
        <Sidebar currentPage={page} onNavigate={setPage} />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <Header
            currentPage={page}
            theme={theme}
            onToggleTheme={toggleTheme}
            onAddTransaction={openAddModal}
          />

          <main className="flex-1 p-4 sm:p-6 pb-24 md:pb-6 overflow-x-hidden">
            <div className="max-w-4xl mx-auto">
              {renderPage()}
            </div>
          </main>
        </div>
      </div>

      {/* Bottom nav – mobile only */}
      <BottomNav currentPage={page} onNavigate={setPage} />

      {/* Transaction modal */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        editTransaction={editingTransaction}
      />

      {/* Toast notification */}
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

import { LayoutDashboard, List, CalendarDays, BarChart3, TrendingUp } from 'lucide-react';

export type Page = 'dashboard' | 'transactions' | 'monthly' | 'yearly';

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'transactions', label: 'Transactions', icon: <List size={20} /> },
  { id: 'monthly', label: 'Monthly', icon: <CalendarDays size={20} /> },
  { id: 'yearly', label: 'Yearly', icon: <BarChart3 size={20} /> },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 min-h-screen">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-gray-200 dark:border-gray-700">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <TrendingUp size={16} className="text-white" />
        </div>
        <span className="text-base font-bold text-gray-900 dark:text-white">MoneyTrack</span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 p-3 flex-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left transition-colors ${
                active
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <span className={active ? 'text-indigo-600 dark:text-indigo-400' : ''}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

// Bottom navigation for mobile
export function BottomNav({ currentPage, onNavigate }: SidebarProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 flex"
      aria-label="Mobile navigation"
    >
      {NAV_ITEMS.map((item) => {
        const active = currentPage === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
              active
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-gray-500 dark:text-gray-400'
            }`}
            aria-current={active ? 'page' : undefined}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

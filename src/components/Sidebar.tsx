import React from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  FolderOpen,
  Shield,
  User,
  Plus,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Tag,
  StickyNote,
  LogOut,
  Flame,
} from 'lucide-react';
import { ActiveView, Category, Habit, Note, Task } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  tasks: Task[];
  categories: Category[];
  notes?: Note[];
  habits?: Habit[];
  selectedCategoryId: string;
  onSelectCategoryFilter: (categoryId: string) => void;
  onOpenQuickAdd: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  tasks,
  categories,
  notes = [],
  habits = [],
  selectedCategoryId,
  onSelectCategoryFilter,
  onOpenQuickAdd,
  isOpenMobile,
  onCloseMobile,
  onLogout,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate badge counts
  const todayPendingCount = tasks.filter(
    (t) => t.status === 'pending' && t.dueDate === todayStr
  ).length;

  const overdueCount = tasks.filter(
    (t) => t.status === 'pending' && t.dueDate < todayStr
  ).length;

  const rolledOverCount = tasks.filter(
    (t) => t.status === 'pending' && t.isRolledOver
  ).length;

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const activeHabitsStreakCount = habits.filter((h) => h.streak > 0).length;

  const navItems = [
    {
      id: 'dashboard' as ActiveView,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      color: 'text-[#3D75DE]',
    },
    {
      id: 'today' as ActiveView,
      label: "Today's Tasks",
      icon: CalendarCheck,
      badge: todayPendingCount > 0 ? todayPendingCount : null,
      badgeColor: 'bg-[#3D75DE] text-white',
    },
    {
      id: 'planner' as ActiveView,
      label: 'Day Planner (Timeline)',
      icon: Clock,
      badge: null,
      color: 'text-blue-500',
    },
    {
      id: 'habits' as ActiveView,
      label: 'Habits & Streaks',
      icon: Flame,
      badge: activeHabitsStreakCount > 0 ? `${activeHabitsStreakCount} 🔥` : null,
      badgeColor: 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 font-bold',
    },
    {
      id: 'upcoming' as ActiveView,
      label: 'Upcoming',
      icon: Calendar,
      badge: null,
    },
    {
      id: 'overdue' as ActiveView,
      label: 'Rolled Over / Overdue',
      icon: RotateCcw,
      badge: rolledOverCount > 0 ? rolledOverCount : null,
      badgeColor: 'bg-red-500 text-white animate-pulse',
    },
    {
      id: 'completed' as ActiveView,
      label: 'Completed',
      icon: CheckCircle,
      badge: completedCount > 0 ? completedCount : null,
      badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'calendar' as ActiveView,
      label: 'Monthly Calendar',
      icon: Calendar,
      badge: null,
    },
    {
      id: 'categories' as ActiveView,
      label: 'Categories',
      icon: FolderOpen,
      badge: categories.length,
      badgeColor: 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300',
    },
    {
      id: 'notes' as ActiveView,
      label: 'Notes & Scratchpad',
      icon: StickyNote,
      badge: notes.length > 0 ? notes.length : null,
      badgeColor: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold',
    },
    {
      id: 'vault' as ActiveView,
      label: 'Document Vault',
      icon: Shield,
      badge: null,
      highlight: true,
    },
    {
      id: 'profile' as ActiveView,
      label: 'Profile & Settings',
      icon: User,
      badge: null,
    },
  ];

  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-3.5">
      {/* Top section: navigation links */}
      <div className="space-y-4">
        {/* Quick Add CTA inside sidebar - compact button */}
        <button
          id="btn-sidebar-add-task"
          onClick={() => {
            onOpenQuickAdd();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#00A86B] hover:bg-[#008f5b] text-white font-medium text-xs shadow-2xs hover:brightness-105 active:scale-[0.99] transition-all"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add Task</span>
        </button>

        {/* Core Views */}
        <div className="space-y-1">
          <p className="px-3 text-[11px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Views
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id && selectedCategoryId === 'all';
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-[#3D75DE] dark:text-blue-400'
                        : item.highlight
                        ? 'text-indigo-500'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== null && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold rounded-full min-w-5 text-center ${
                      item.badgeColor || 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Categories Quick Filter */}
        <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between px-3">
            <p className="text-[11px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
              Categories
            </p>
            <button
              onClick={() => handleNavClick('categories')}
              className="text-[11px] text-[#3D75DE] hover:underline font-medium"
            >
              Edit
            </button>
          </div>

          <div className="space-y-0.5 mt-1">
            <button
              onClick={() => {
                onSelectCategoryFilter('all');
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCategoryId === 'all' && activeView !== 'vault' && activeView !== 'profile'
                  ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                <span>All Categories</span>
              </div>
              <span className="text-[10px] text-slate-400">
                {tasks.filter((t) => t.status === 'pending').length}
              </span>
            </button>

            {categories.map((cat) => {
              const count = tasks.filter(
                (t) => t.categoryId === cat.id && t.status === 'pending'
              ).length;
              const isCatSelected = selectedCategoryId === cat.id;

              return (
                <button
                  key={cat.id}
                  id={`filter-cat-${cat.id}`}
                  onClick={() => {
                    onSelectCategoryFilter(cat.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isCatSelected
                      ? 'bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="truncate">{cat.name}</span>
                  </div>
                  {count > 0 && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Actions & creator credit */}
      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
        {onLogout && (
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
          >
            <span className="flex items-center gap-2">
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </span>
            <span className="text-[10px] text-slate-400 font-normal">Sign out</span>
          </button>
        )}

        <div className="px-3 py-1 text-[11px] text-slate-400 dark:text-slate-500 text-center font-medium">
          Created by{' '}
          <a
            href="https://www.linkedin.com/in/suhas-sridhara/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-700 dark:text-slate-300 font-semibold hover:text-[#3D75DE] dark:hover:text-blue-400 hover:underline transition-colors"
          >
            Suhas Sridhara
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white dark:bg-slate-900 shadow-2xl z-50 overflow-y-auto flex flex-col">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                Navigation
              </span>
              <button
                onClick={onCloseMobile}
                className="text-xs text-slate-500 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

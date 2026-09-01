import React, { useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Calendar,
  RotateCcw,
  CheckCircle,
  FolderOpen,
  Shield,
  User,
  StickyNote,
  LogOut,
  Flame,
  ChevronDown,
  Plus,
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
  onOpenQuickAdd?: () => void;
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
  isOpenMobile,
  onCloseMobile,
  onLogout,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Accordion expansion states
  const [categoriesSubOpen, setCategoriesSubOpen] = useState(true);

  // Badge calculations
  const todayPendingCount = tasks.filter(
    (t) => t.status === 'pending' && t.dueDate === todayStr
  ).length;

  const upcomingCount = tasks.filter(
    (t) => t.status === 'pending' && t.dueDate > todayStr
  ).length;

  const rolledOverCount = tasks.filter(
    (t) => t.status === 'pending' && (t.isRolledOver || t.rolloverCount > 0)
  ).length;

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const activeHabitsStreakCount = habits.filter((h) => h.streak > 0).length;

  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const isViewActive = (view: ActiveView) => {
    if (view === 'calendar') {
      return (
        (activeView === 'calendar' ||
          activeView === 'calendar_day' ||
          activeView === 'calendar_week' ||
          activeView === 'calendar_month' ||
          activeView === 'calendar_timeline' ||
          activeView === 'planner') &&
        selectedCategoryId === 'all'
      );
    }
    if (view === 'account') {
      return (
        (activeView === 'account' ||
          activeView === 'profile' ||
          activeView === 'settings') &&
        selectedCategoryId === 'all'
      );
    }
    return activeView === view && selectedCategoryId === 'all';
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-3.5 space-y-4">
      {/* Top section: Structured Navigation */}
      <div className="space-y-4">
        {/* 1. HOME */}
        <div className="space-y-1">
          <p className="px-2.5 text-[10px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Home
          </p>
          <button
            type="button"
            id="nav-item-dashboard"
            onClick={() => handleNavClick('dashboard')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('dashboard')
                ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <LayoutDashboard
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('dashboard')
                    ? 'text-[#3D75DE] dark:text-blue-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">Dashboard</span>
            </div>
          </button>
        </div>

        {/* 2. TASKS */}
        <div className="space-y-1">
          <p className="px-2.5 text-[10px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Tasks
          </p>

          {/* Today */}
          <button
            type="button"
            id="nav-item-today"
            onClick={() => handleNavClick('today')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('today')
                ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <CalendarCheck
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('today')
                    ? 'text-[#3D75DE] dark:text-blue-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">Today</span>
            </div>
            {todayPendingCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-[#3D75DE] text-white">
                {todayPendingCount}
              </span>
            )}
          </button>

          {/* Upcoming */}
          <button
            type="button"
            id="nav-item-upcoming"
            onClick={() => handleNavClick('upcoming')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('upcoming')
                ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Calendar
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('upcoming')
                    ? 'text-[#3D75DE] dark:text-blue-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">Upcoming</span>
            </div>
            {upcomingCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {upcomingCount}
              </span>
            )}
          </button>

          {/* Calendar (Direct link, no sub-dropdown) */}
          <button
            type="button"
            id="nav-item-calendar"
            onClick={() => handleNavClick('calendar')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('calendar')
                ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Calendar
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('calendar')
                    ? 'text-[#3D75DE] dark:text-blue-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">Calendar</span>
            </div>
          </button>

          {/* Rolled Over (Direct under Tasks) */}
          <button
            type="button"
            id="nav-item-rolled-over"
            onClick={() => handleNavClick('rolled_over')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('rolled_over')
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <RotateCcw
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('rolled_over')
                    ? 'text-amber-600'
                    : 'text-amber-500'
                }`}
              />
              <span className="truncate">Rolled Over</span>
            </div>
            {rolledOverCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                {rolledOverCount}
              </span>
            )}
          </button>

          {/* Completed (Direct under Tasks) */}
          <button
            type="button"
            id="nav-item-completed"
            onClick={() => handleNavClick('completed')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('completed')
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <CheckCircle
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('completed')
                    ? 'text-emerald-600'
                    : 'text-emerald-500'
                }`}
              />
              <span className="truncate">Completed</span>
            </div>
            {completedCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                {completedCount}
              </span>
            )}
          </button>
        </div>

        {/* 3. PRODUCTIVITY */}
        <div className="space-y-1">
          <p className="px-2.5 text-[10px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Productivity
          </p>

          {/* Habits & Streaks */}
          <button
            type="button"
            id="nav-item-habits"
            onClick={() => handleNavClick('habits')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('habits')
                ? 'bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Flame
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('habits')
                    ? 'text-orange-500'
                    : 'text-orange-400 dark:text-orange-500'
                }`}
              />
              <span className="truncate">Habits & Streaks</span>
            </div>
            {activeHabitsStreakCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300">
                {activeHabitsStreakCount} 🔥
              </span>
            )}
          </button>

          {/* Notes & Scratchpad */}
          <button
            type="button"
            id="nav-item-notes"
            onClick={() => handleNavClick('notes')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('notes')
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <StickyNote
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('notes')
                    ? 'text-amber-600'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">Notes & Scratchpad</span>
            </div>
            {notes.length > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                {notes.length}
              </span>
            )}
          </button>

          {/* Document Vault */}
          <button
            type="button"
            id="nav-item-vault"
            onClick={() => handleNavClick('vault')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('vault')
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Shield
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('vault')
                    ? 'text-indigo-600'
                    : 'text-indigo-400'
                }`}
              />
              <span className="truncate">Document Vault</span>
            </div>
          </button>
        </div>

        {/* 4. ORGANIZE */}
        <div className="space-y-1">
          <p className="px-2.5 text-[10px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Organize
          </p>

          {/* Categories Sub-Group */}
          <div>
            <button
              type="button"
              onClick={() => setCategoriesSubOpen(!categoriesSubOpen)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 truncate">
                <FolderOpen className="w-4 h-4 text-[#3D75DE]" />
                <span className="truncate">Categories</span>
              </div>
              <ChevronDown
                className={`w-3 h-3 text-slate-400 transition-transform duration-150 ${
                  categoriesSubOpen ? '' : '-rotate-90'
                }`}
              />
            </button>

            {categoriesSubOpen && (
              <div className="pl-2 space-y-0.5 mt-0.5 border-l-2 border-slate-100 dark:border-slate-800 ml-3">
                <button
                  type="button"
                  onClick={() => handleNavClick('categories_all')}
                  className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    activeView === 'categories_all' || activeView === 'categories'
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span>All Categories</span>
                  <span className="text-[10px] text-slate-400 font-bold">{categories.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('categories_create')}
                  className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    activeView === 'categories_create'
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span>Create Category</span>
                  <Plus className="w-3 h-3 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('categories_manage')}
                  className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    activeView === 'categories_manage'
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span>Manage Categories</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 5. ACCOUNT */}
        <div className="space-y-1">
          <p className="px-2.5 text-[10px] font-extrabold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
            Account
          </p>

          {/* Hyperlinked Account Item */}
          <button
            type="button"
            id="nav-item-account"
            onClick={() => handleNavClick('account')}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('account')
                ? 'bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 font-bold shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <User
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('account')
                    ? 'text-[#3D75DE] dark:text-blue-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">Account</span>
            </div>
          </button>

          {/* Log Out (directly below Account) */}
          {onLogout && (
            <button
              type="button"
              id="nav-item-logout"
              onClick={() => {
                onCloseMobile();
                onLogout();
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Creator Credit Footer */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="px-2 py-1 text-[11px] text-slate-400 dark:text-slate-500 text-center font-medium">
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
                Menu
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="text-xs text-slate-500 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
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

import React, { useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Calendar,
  RotateCcw,
  CheckCircle,
  FolderOpen,
  Shield,
  StickyNote,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { ActiveView, Category, Note, Task } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  tasks: Task[];
  categories: Category[];
  notes?: Note[];
  selectedCategoryId: string;
  onSelectCategoryFilter: (categoryId: string) => void;
  onOpenQuickAdd?: () => void;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  tasks,
  categories,
  notes = [],
  selectedCategoryId,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  // Categories dropdown closed by default per user instruction
  const [categoriesSubOpen, setCategoriesSubOpen] = useState(false);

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

  const handleNavClick = (view: ActiveView) => {
    onSelectView(view);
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
    return activeView === view && selectedCategoryId === 'all';
  };

  const navItemClass = (active: boolean) =>
    `w-full flex items-center justify-between px-3 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
      active
        ? 'bg-[#EFEAFF] text-[#6D4AFF] dark:bg-[#6D4AFF]/20 dark:text-[#A995FF]'
        : 'text-[#6E7187] dark:text-slate-400 hover:bg-[#F7F5FC] dark:hover:bg-slate-800/60 hover:text-[#18183A] dark:hover:text-slate-200'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 space-y-5">
      <div className="space-y-5">
        {/* 1. HOME */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold tracking-widest text-[#8D90A6] dark:text-slate-500 uppercase">
            Home
          </p>
          <button
            type="button"
            id="nav-item-dashboard"
            onClick={() => handleNavClick('dashboard')}
            className={navItemClass(isViewActive('dashboard'))}
          >
            <div className="flex items-center gap-2.5 truncate">
              <LayoutDashboard
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('dashboard')
                    ? 'text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#8D90A6] dark:text-slate-500'
                }`}
              />
              <span className="truncate">Dashboard</span>
            </div>
          </button>
        </div>

        {/* 2. TASKS */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold tracking-widest text-[#8D90A6] dark:text-slate-500 uppercase">
            Tasks
          </p>

          <button
            type="button"
            id="nav-item-today"
            onClick={() => handleNavClick('today')}
            className={navItemClass(isViewActive('today'))}
          >
            <div className="flex items-center gap-2.5 truncate">
              <CalendarCheck
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('today')
                    ? 'text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#8D90A6] dark:text-slate-500'
                }`}
              />
              <span className="truncate">Today</span>
            </div>
            {todayPendingCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#6D4AFF] text-white tabular-nums">
                {todayPendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            id="nav-item-upcoming"
            onClick={() => handleNavClick('upcoming')}
            className={navItemClass(isViewActive('upcoming'))}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Calendar
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('upcoming')
                    ? 'text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#8D90A6] dark:text-slate-500'
                }`}
              />
              <span className="truncate">Upcoming</span>
            </div>
            {upcomingCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#F3F0FF] dark:bg-slate-800 text-[#6D4AFF] dark:text-slate-300 tabular-nums">
                {upcomingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            id="nav-item-calendar"
            onClick={() => handleNavClick('calendar')}
            className={navItemClass(isViewActive('calendar'))}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Calendar
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('calendar')
                    ? 'text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#8D90A6] dark:text-slate-500'
                }`}
              />
              <span className="truncate">Planner & Calendar</span>
            </div>
          </button>

          <button
            type="button"
            id="nav-item-rolled-over"
            onClick={() => handleNavClick('rolled_over')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('rolled_over')
                ? 'bg-amber-500/12 text-amber-700 dark:text-amber-400'
                : 'text-[#6E7187] dark:text-slate-400 hover:bg-[#F7F5FC] dark:hover:bg-slate-800/60 hover:text-[#18183A] dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <RotateCcw className="w-4 h-4 shrink-0 text-amber-500" />
              <span className="truncate">Rolled Over</span>
            </div>
            {rolledOverCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 tabular-nums">
                {rolledOverCount}
              </span>
            )}
          </button>

          <button
            type="button"
            id="nav-item-completed"
            onClick={() => handleNavClick('completed')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
              isViewActive('completed')
                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                : 'text-[#6E7187] dark:text-slate-400 hover:bg-[#F7F5FC] dark:hover:bg-slate-800/60 hover:text-[#18183A] dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 truncate">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-500" />
              <span className="truncate">Completed</span>
            </div>
            {completedCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 tabular-nums">
                {completedCount}
              </span>
            )}
          </button>
        </div>

        {/* 3. PRODUCTIVITY */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold tracking-widest text-[#8D90A6] dark:text-slate-500 uppercase">
            Workspace
          </p>

          <button
            type="button"
            id="nav-item-notes"
            onClick={() => handleNavClick('notes')}
            className={navItemClass(isViewActive('notes'))}
          >
            <div className="flex items-center gap-2.5 truncate">
              <StickyNote
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('notes')
                    ? 'text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#8D90A6] dark:text-slate-500'
                }`}
              />
              <span className="truncate">Notes & Scratchpad</span>
            </div>
            {notes.length > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#F3F0FF] dark:bg-slate-800 text-[#6D4AFF] dark:text-slate-300 tabular-nums">
                {notes.length}
              </span>
            )}
          </button>

          <button
            type="button"
            id="nav-item-vault"
            onClick={() => handleNavClick('vault')}
            className={navItemClass(isViewActive('vault'))}
          >
            <div className="flex items-center gap-2.5 truncate">
              <Shield
                className={`w-4 h-4 shrink-0 ${
                  isViewActive('vault')
                    ? 'text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#8D90A6] dark:text-slate-500'
                }`}
              />
              <span className="truncate">Document Vault</span>
            </div>
          </button>
        </div>

        {/* 4. ORGANIZE */}
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-bold tracking-widest text-[#8D90A6] dark:text-slate-500 uppercase">
            Organize
          </p>

          <div>
            <button
              type="button"
              onClick={() => setCategoriesSubOpen(!categoriesSubOpen)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-2xl text-xs font-semibold text-[#6E7187] dark:text-slate-400 hover:bg-[#F7F5FC] dark:hover:bg-slate-800/60 hover:text-[#18183A] dark:hover:text-slate-200 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5 truncate">
                <FolderOpen className="w-4 h-4 text-[#6D4AFF] dark:text-[#A995FF]" />
                <span className="truncate">Categories</span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#8D90A6] transition-transform duration-150 ${
                  categoriesSubOpen ? '' : '-rotate-90'
                }`}
              />
            </button>

            {categoriesSubOpen && (
              <div className="pl-2 space-y-0.5 mt-1 border-l border-[#ECE8F6] dark:border-slate-800 ml-4">
                <button
                  type="button"
                  onClick={() => handleNavClick('categories_all')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                    activeView === 'categories_all' || activeView === 'categories'
                      ? 'bg-[#EFEAFF] text-[#6D4AFF] dark:bg-[#6D4AFF]/20 dark:text-[#A995FF]'
                      : 'text-[#6E7187] dark:text-slate-400 hover:text-[#18183A] dark:hover:text-slate-200'
                  }`}
                >
                  <span>All Categories</span>
                  <span className="text-[10px] text-[#8D90A6] font-medium tabular-nums">
                    {categories.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('categories_create')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                    activeView === 'categories_create'
                      ? 'bg-[#EFEAFF] text-[#6D4AFF] dark:bg-[#6D4AFF]/20 dark:text-[#A995FF]'
                      : 'text-[#6E7187] dark:text-slate-400 hover:text-[#18183A] dark:hover:text-slate-200'
                  }`}
                >
                  <span>Create Category</span>
                  <Plus className="w-3 h-3 text-[#8D90A6]" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('categories_manage')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                    activeView === 'categories_manage'
                      ? 'bg-[#EFEAFF] text-[#6D4AFF] dark:bg-[#6D4AFF]/20 dark:text-[#A995FF]'
                      : 'text-[#6E7187] dark:text-slate-400 hover:text-[#18183A] dark:hover:text-slate-200'
                  }`}
                >
                  <span>Manage Categories</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Creator Credit Footer (No Account section in sidebar per user instruction) */}
      <div className="pt-3 border-t border-[#F1EEF9] dark:border-slate-800/80">
        <div className="px-2 py-1 text-[11px] text-[#8D90A6] dark:text-slate-500 text-center font-medium">
          Created by{' '}
          <a
            href="https://www.linkedin.com/in/suhas-sridhara/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#18183A] dark:text-slate-400 font-semibold hover:text-[#6D4AFF] dark:hover:text-[#A995FF] transition-colors"
          >
            Suhas Sridhara
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <aside className="hidden md:flex w-60 shrink-0 rounded-3xl bg-white/95 dark:bg-[#1B1D2C]/95 backdrop-blur-md border border-[#ECE8F6] dark:border-slate-800/80 allspace-card h-[calc(100vh-6rem)] sticky top-20 flex-col overflow-hidden">
      <div className="h-full overflow-y-auto no-scrollbar">{sidebarContent}</div>
    </aside>
  );
};

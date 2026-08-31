import React from 'react';
import {
  ListTodo,
  Calendar,
  Shield,
  User,
  CheckCircle2,
  Plus,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ActiveView } from '../types';

interface BottomDockProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenQuickAdd: () => void;
  pendingTasksCount: number;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeView,
  onNavigate,
  onOpenQuickAdd,
  pendingTasksCount,
}) => {
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 select-none">
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 shadow-lg shadow-slate-900/5 dark:shadow-black/40">
        {/* 1. Queue / Tasks */}
        <button
          type="button"
          id="dock-btn-dashboard"
          onClick={() => onNavigate('dashboard')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeView === 'dashboard' || activeView === 'today' || activeView === 'upcoming' || activeView === 'overdue'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Task Queue"
        >
          <ListTodo className="w-4 h-4" />
          <span className="hidden sm:inline">Queue</span>
          {pendingTasksCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.2 text-[10px] font-mono font-bold rounded-full bg-emerald-600 text-white">
              {pendingTasksCount}
            </span>
          )}
        </button>

        {/* 2. Calendar */}
        <button
          type="button"
          id="dock-btn-calendar"
          onClick={() => onNavigate('calendar')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeView === 'calendar'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Calendar Schedule"
        >
          <Calendar className="w-4 h-4" />
          <span className="hidden sm:inline">Calendar</span>
        </button>

        {/* 3. Document Vault */}
        <button
          type="button"
          id="dock-btn-vault"
          onClick={() => onNavigate('vault')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeView === 'vault'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Document Vault"
        >
          <Shield className="w-4 h-4" />
          <span className="hidden sm:inline">Vault</span>
        </button>

        {/* 4. Completed Archive */}
        <button
          type="button"
          id="dock-btn-completed"
          onClick={() => onNavigate('completed')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeView === 'completed'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Completed Archive"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span className="hidden sm:inline">Completed</span>
        </button>

        {/* 5. Account / Settings */}
        <button
          type="button"
          id="dock-btn-profile"
          onClick={() => onNavigate('profile')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            activeView === 'profile'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Profile & Settings"
        >
          <User className="w-4 h-4" />
          <span className="hidden sm:inline">Profile</span>
        </button>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-800 mx-0.5" />

        {/* Quick Add Button */}
        <button
          type="button"
          id="dock-btn-add"
          onClick={onOpenQuickAdd}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#00A86B] hover:bg-[#008f5b] text-white text-xs font-semibold shadow-xs active:scale-95 transition-all"
          title="Create New Task (or press Enter in quick-add)"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New</span>
        </button>
      </div>
    </div>
  );
};

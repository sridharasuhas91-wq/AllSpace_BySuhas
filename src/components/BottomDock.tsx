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
  StickyNote,
  Mic,
  Flame,
  Clock,
} from 'lucide-react';
import { ActiveView } from '../types';

interface BottomDockProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenQuickAdd: () => void;
  onOpenQuickVoiceNote?: () => void;
  pendingTasksCount: number;
  notesCount?: number;
  habitsCount?: number;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeView,
  onNavigate,
  onOpenQuickAdd,
  onOpenQuickVoiceNote,
  pendingTasksCount,
  notesCount = 0,
  habitsCount = 0,
}) => {
  return (
    <nav
      aria-label="Quick Navigation Dock"
      className="fixed bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 select-none max-w-[calc(100vw-12px)] w-max"
    >
      <div className="flex items-center gap-0.5 sm:gap-1.5 p-1 sm:p-1.5 pl-1.5 pr-2 sm:pl-2.5 sm:pr-3 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-900/10 dark:shadow-black/60 overflow-x-auto no-scrollbar">
        {/* 1. Tasks / Queue */}
        <button
          type="button"
          id="dock-btn-dashboard"
          onClick={() => onNavigate('dashboard')}
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 whitespace-nowrap ${
            activeView === 'dashboard' || activeView === 'today' || activeView === 'upcoming' || activeView === 'overdue'
              ? 'bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Task Queue & Dashboard"
        >
          <ListTodo className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Tasks</span>
          {pendingTasksCount > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-[#3D75DE] text-white leading-none">
              {pendingTasksCount}
            </span>
          )}
        </button>

        {/* 2. Day Planner Timeline */}
        <button
          type="button"
          id="dock-btn-planner"
          onClick={() => onNavigate('planner')}
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 whitespace-nowrap ${
            activeView === 'planner'
              ? 'bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Time-Blocking Day Planner"
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Planner</span>
        </button>

        {/* 3. Habits & Streaks */}
        <button
          type="button"
          id="dock-btn-habits"
          onClick={() => onNavigate('habits')}
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 whitespace-nowrap ${
            activeView === 'habits'
              ? 'bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-300 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Habits & Daily Streaks"
        >
          <Flame className="w-4 h-4 text-orange-500 shrink-0" />
          <span className="hidden sm:inline">Habits</span>
        </button>

        {/* 4. Notes */}
        <button
          type="button"
          id="dock-btn-notes"
          onClick={() => onNavigate('notes')}
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 whitespace-nowrap ${
            activeView === 'notes'
              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Notes & Scratchpad"
        >
          <StickyNote className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="hidden sm:inline">Notes</span>
          {notesCount > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-500 text-white leading-none">
              {notesCount}
            </span>
          )}
        </button>

        {/* 5. Calendar */}
        <button
          type="button"
          id="dock-btn-calendar"
          onClick={() => onNavigate('calendar')}
          className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 whitespace-nowrap ${
            activeView === 'calendar'
              ? 'bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400 font-bold shadow-2xs'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
          title="Monthly Calendar"
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">Calendar</span>
        </button>

        {/* Subtle Divider */}
        <div className="w-px h-4 sm:h-5 bg-slate-200 dark:bg-slate-800 mx-0.5 sm:mx-1 shrink-0" />

        {/* 6. Quick Voice Note Action Button */}
        {onOpenQuickVoiceNote && (
          <button
            type="button"
            id="dock-btn-voice-note"
            onClick={onOpenQuickVoiceNote}
            className="flex items-center gap-1 sm:gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white text-xs font-semibold shadow-xs active:scale-95 transition-all shrink-0 whitespace-nowrap"
            title="Quick Voice Note (Transcribes voice directly to a note)"
          >
            <Mic className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Voice Note</span>
          </button>
        )}

        {/* 7. New Task Action Button */}
        <button
          type="button"
          id="dock-btn-add"
          onClick={onOpenQuickAdd}
          className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#00A86B] hover:bg-[#008f5b] active:bg-[#00784d] text-white text-xs font-semibold shadow-sm active:scale-95 transition-all shrink-0 whitespace-nowrap"
          title="Create New Task"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
          <span className="hidden sm:inline">New Task</span>
          <span className="sm:hidden font-semibold">Task</span>
        </button>
      </div>
    </nav>
  );
};

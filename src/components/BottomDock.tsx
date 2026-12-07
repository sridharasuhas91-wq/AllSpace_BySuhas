import React from 'react';
import { Plus, Mic, Home, Calendar, StickyNote, User } from 'lucide-react';
import { ActiveView } from '../types';

interface BottomDockProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onOpenQuickAdd: () => void;
  onOpenQuickVoiceNote?: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeView,
  onSelectView,
  onOpenQuickAdd,
  onOpenQuickVoiceNote,
}) => {
  const isHomeActive = activeView === 'dashboard' || activeView === 'today' || activeView === 'upcoming' || activeView === 'overdue' || activeView === 'rolled_over' || activeView === 'completed';
  const isPlannerActive =
    activeView === 'calendar' ||
    activeView === 'calendar_day' ||
    activeView === 'calendar_week' ||
    activeView === 'calendar_month' ||
    activeView === 'calendar_timeline' ||
    activeView === 'planner';
  const isNotesActive = activeView === 'notes';
  const isMoreActive =
    activeView === 'account' ||
    activeView === 'profile' ||
    activeView === 'settings' ||
    activeView === 'vault' ||
    activeView === 'categories' ||
    activeView === 'categories_all' ||
    activeView === 'categories_create' ||
    activeView === 'categories_manage';

  return (
    <>
      {/* Desktop Floating Action Pill Dock */}
      <nav
        aria-label="Quick Action Dock"
        className="hidden md:block fixed bottom-6 left-1/2 -translate-x-1/2 z-40 select-none"
      >
        <div className="flex items-center gap-2 p-1.5 px-2.5 rounded-full bg-white/90 dark:bg-[#1B1D2C]/90 backdrop-blur-2xl border border-[#ECE8F6] dark:border-slate-800/80 shadow-[0_10px_30px_rgba(34,24,92,0.10)]">
          {onOpenQuickVoiceNote && (
            <button
              type="button"
              id="dock-btn-voice-note"
              onClick={onOpenQuickVoiceNote}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EFEAFF] dark:bg-slate-800 hover:bg-[#E4DCFF] dark:hover:bg-slate-700 text-[#6D4AFF] dark:text-[#A995FF] text-xs font-bold active:scale-95 transition-all shrink-0 whitespace-nowrap cursor-pointer"
              title="Dictate speech into notes or tasks"
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>Voice Note</span>
            </button>
          )}

          <button
            type="button"
            id="dock-btn-add"
            onClick={onOpenQuickAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold shadow-sm shadow-[#6D4AFF]/30 active:scale-95 transition-all shrink-0 whitespace-nowrap cursor-pointer"
            title="Create New Task"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
            <span>New Task</span>
          </button>
        </div>
      </nav>

      {/* Mobile Bottom 5-Slot Navigation Bar (matching screenshots) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#1B1D2C]/95 backdrop-blur-xl border-t border-[#ECE8F6] dark:border-slate-800/80 px-2 pb-[env(safe-area-inset-bottom)] select-none"
      >
        <div className="grid grid-cols-5 items-center h-16 max-w-md mx-auto">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => onSelectView('dashboard')}
            className="flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer"
          >
            <span
              className={`px-3.5 py-1 rounded-full transition-colors ${
                isHomeActive ? 'bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              <Home className="w-4 h-4" />
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isHomeActive ? 'text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              Home
            </span>
          </button>

          {/* 2. Planner */}
          <button
            type="button"
            onClick={() => onSelectView('calendar')}
            className="flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer"
          >
            <span
              className={`px-3.5 py-1 rounded-full transition-colors ${
                isPlannerActive ? 'bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              <Calendar className="w-4 h-4" />
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isPlannerActive ? 'text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              Planner
            </span>
          </button>

          {/* 3. Center Elevated + FAB */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              id="mobile-fab-add"
              onClick={onOpenQuickAdd}
              aria-label="Add Task"
              className="w-12 h-12 -mt-5 rounded-full bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(109,74,255,0.4)] active:scale-90 transition-transform cursor-pointer ring-4 ring-white dark:ring-[#1B1D2C]"
            >
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </button>
          </div>

          {/* 4. Notes */}
          <button
            type="button"
            onClick={() => onSelectView('notes')}
            className="flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer"
          >
            <span
              className={`px-3.5 py-1 rounded-full transition-colors ${
                isNotesActive ? 'bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              <StickyNote className="w-4 h-4" />
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isNotesActive ? 'text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              Notes
            </span>
          </button>

          {/* 5. More / Profile */}
          <button
            type="button"
            onClick={() => onSelectView('settings')}
            className="flex flex-col items-center justify-center gap-0.5 py-1 cursor-pointer"
          >
            <span
              className={`px-3.5 py-1 rounded-full transition-colors ${
                isMoreActive ? 'bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              <User className="w-4 h-4" />
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isMoreActive ? 'text-[#6D4AFF] dark:text-[#A995FF]' : 'text-[#8D90A6] dark:text-slate-400'
              }`}
            >
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};

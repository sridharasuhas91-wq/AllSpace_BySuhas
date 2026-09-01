import React from 'react';
import { Plus, Mic } from 'lucide-react';

interface BottomDockProps {
  onOpenQuickAdd: () => void;
  onOpenQuickVoiceNote?: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  onOpenQuickAdd,
  onOpenQuickVoiceNote,
}) => {
  return (
    <nav
      aria-label="Quick Action Dock"
      className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 select-none"
    >
      <div className="flex items-center gap-2 p-1.5 px-2.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-lg shadow-black/5">
        {/* 1. Quick Voice Note Action Button */}
        {onOpenQuickVoiceNote && (
          <button
            type="button"
            id="dock-btn-voice-note"
            onClick={onOpenQuickVoiceNote}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold active:scale-95 transition-all shrink-0 whitespace-nowrap cursor-pointer"
            title="Dictate speech into notes or tasks"
          >
            <Mic className="w-3.5 h-3.5 shrink-0 text-amber-500" />
            <span>Voice Note</span>
          </button>
        )}

        {/* 2. New Task Action Button */}
        <button
          type="button"
          id="dock-btn-add"
          onClick={onOpenQuickAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] hover:bg-[#0066d6] text-white text-xs font-semibold shadow-xs active:scale-95 transition-all shrink-0 whitespace-nowrap cursor-pointer"
          title="Create New Task"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
          <span>New Task</span>
        </button>
      </div>
    </nav>
  );
};

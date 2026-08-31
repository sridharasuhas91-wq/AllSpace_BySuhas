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
      className="fixed bottom-3.5 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 select-none"
    >
      <div className="flex items-center gap-2 p-1.5 px-2 sm:px-2.5 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-900/10 dark:shadow-black/60">
        {/* 1. Quick Voice Note Action Button */}
        {onOpenQuickVoiceNote && (
          <button
            type="button"
            id="dock-btn-voice-note"
            onClick={onOpenQuickVoiceNote}
            className="flex items-center gap-1.5 px-3.5 py-1.5 sm:py-2 rounded-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all shrink-0 whitespace-nowrap cursor-pointer"
            title="Quick Voice Note (Dictate speech into notes or tasks)"
          >
            <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Voice Note</span>
          </button>
        )}

        {/* 2. New Task Action Button */}
        <button
          type="button"
          id="dock-btn-add"
          onClick={onOpenQuickAdd}
          className="flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#00A86B] hover:bg-[#008f5b] active:bg-[#00784d] text-white text-xs font-bold shadow-sm active:scale-95 transition-all shrink-0 whitespace-nowrap cursor-pointer"
          title="Create New Task"
        >
          <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5] shrink-0" />
          <span>New Task</span>
        </button>
      </div>
    </nav>
  );
};

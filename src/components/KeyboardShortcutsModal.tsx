import React from 'react';
import { X, Command } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'N', desc: 'Create a new task' },
    { key: '/', desc: 'Focus global search input' },
    { key: 'D', desc: 'Switch to Dashboard' },
    { key: 'T', desc: "Switch to Today's tasks" },
    { key: 'U', desc: 'Switch to Upcoming tasks' },
    { key: 'O', desc: 'Switch to Rolled Over / Overdue' },
    { key: 'C', desc: 'Switch to Monthly Calendar' },
    { key: 'V', desc: 'Switch to Document Vault' },
    { key: 'P', desc: 'Switch to Profile & Settings' },
    { key: '?', desc: 'Toggle keyboard shortcuts cheat sheet' },
    { key: 'Esc', desc: 'Close any active modal or menu' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Command className="w-5 h-5 text-[#3D75DE]" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Keyboard Shortcuts
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 my-4 max-h-[60vh] overflow-y-auto">
          {shortcuts.map((s, idx) => (
            <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-medium">{s.desc}</span>
              <kbd className="font-mono text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold shadow-xs">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-2 text-center">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
};

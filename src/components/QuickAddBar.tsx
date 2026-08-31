import React, { useState, useMemo } from 'react';
import {
  Plus,
  Calendar,
  Clock,
  Flag,
  Tag,
  Repeat,
  Sparkles,
  ArrowRight,
  Maximize2,
  Mic,
} from 'lucide-react';
import { Category, Priority, Task } from '../types';
import { parseNaturalTaskInput, formatDateToYYYYMMDD } from '../utils/naturalInput';

interface QuickAddBarProps {
  categories: Category[];
  userId: string;
  onAddTask: (newTask: Omit<Task, 'id' | 'createdAt'>) => void;
  onOpenFullModalWithDraft?: (draft: Partial<Task>) => void;
  onOpenVoiceTaskModal?: () => void;
}

export const QuickAddBar: React.FC<QuickAddBarProps> = ({
  categories,
  userId,
  onAddTask,
  onOpenFullModalWithDraft,
  onOpenVoiceTaskModal,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Parse natural language in real-time
  const parsed = useMemo(() => {
    if (!inputValue.trim()) return null;
    return parseNaturalTaskInput(inputValue, categories);
  }, [inputValue, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !parsed) return;

    // Find category ID
    let categoryId = categories[0]?.id || 'cat-work';
    if (parsed.categoryName) {
      const match = categories.find(
        (c) => c.name.toLowerCase() === parsed.categoryName?.toLowerCase()
      );
      if (match) categoryId = match.id;
    }

    onAddTask({
      title: parsed.title,
      dueDate: parsed.dueDate,
      dueTime: parsed.dueTime,
      status: 'pending',
      priority: parsed.priority,
      categoryId,
      rolloverCount: 0,
      isRolledOver: false,
      recurring: parsed.recurring,
      reminders: parsed.dueTime
        ? [{ id: `rem-${Date.now()}`, time: parsed.dueTime, type: 'specific_time' }]
        : [],
      subtasks: [],
      userId,
    });

    setInputValue('');
  };

  const handleExpandFullModal = () => {
    if (!onOpenFullModalWithDraft) return;

    let categoryId = categories[0]?.id || 'cat-work';
    if (parsed?.categoryName) {
      const match = categories.find(
        (c) => c.name.toLowerCase() === parsed.categoryName?.toLowerCase()
      );
      if (match) categoryId = match.id;
    }

    onOpenFullModalWithDraft({
      title: parsed?.title || inputValue,
      dueDate: parsed?.dueDate || formatDateToYYYYMMDD(new Date()),
      dueTime: parsed?.dueTime,
      priority: parsed?.priority || 'medium',
      categoryId,
      recurring: parsed?.recurring,
      reminders: parsed?.dueTime
        ? [{ id: `rem-${Date.now()}`, time: parsed.dueTime, type: 'specific_time' }]
        : [],
    });

    setInputValue('');
  };

  const sampleInputs = [
    'Meeting tomorrow 3 PM #work',
    'Dentist next Friday 10:30 AM !high',
    'Review PR today 5pm #work',
    'Hydration check every 1 hour 9am-6pm #health',
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-sm transition-all">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              id="quick-add-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => setIsFocused(true)}
              placeholder='Try typing: "Meeting tomorrow 3 PM #work !high" or "Call Alex at 5pm"'
              className="w-full pl-3 pr-24 py-2.5 text-sm sm:text-base rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/40 focus:border-[#3D75DE] transition-all"
            />

            {inputValue.trim() && (
              <button
                type="button"
                onClick={handleExpandFullModal}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700 text-xs flex items-center gap-1 transition-colors"
                title="Expand full task editor with subtasks & multiple reminders"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Details</span>
              </button>
            )}
          </div>

          {onOpenVoiceTaskModal && (
            <button
              type="button"
              id="quick-add-voice-btn"
              onClick={onOpenVoiceTaskModal}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 text-[#3D75DE] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 font-semibold text-xs sm:text-sm shadow-2xs active:scale-95 transition-all shrink-0"
              title="Speak to create tasks & reminders using Gemini AI voice recognition"
            >
              <Mic className="w-4 h-4" />
              <span className="hidden md:inline">Voice</span>
            </button>
          )}

          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs sm:text-sm shadow-sm active:scale-95 transition-all shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>

        {/* Live Natural Parser Detection Tags */}
        {parsed && inputValue.trim() && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs animate-in fade-in duration-150">
            <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#3D75DE]" /> Parsed:
            </span>

            {/* Date Tag */}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#3D75DE] dark:text-blue-400 font-medium border border-blue-200 dark:border-blue-800/60">
              <Calendar className="w-3 h-3" />
              {parsed.dueDate}
            </span>

            {/* Time Tag */}
            {parsed.dueTime && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 font-medium border border-emerald-200 dark:border-emerald-800/60">
                <Clock className="w-3 h-3" />
                {parsed.dueTime}
              </span>
            )}

            {/* Priority Tag */}
            {parsed.priority !== 'medium' && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-medium border ${
                  parsed.priority === 'high'
                    ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Flag className="w-3 h-3" />
                {parsed.priority.toUpperCase()}
              </span>
            )}

            {/* Category Tag */}
            {parsed.categoryName && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 font-medium border border-purple-200 dark:border-purple-800">
                <Tag className="w-3 h-3" />
                {parsed.categoryName}
              </span>
            )}

            {/* Recurring Tag */}
            {parsed.recurring && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 font-medium border border-amber-200 dark:border-amber-800">
                <Repeat className="w-3 h-3" />
                {parsed.recurring.type === 'hourly_window'
                  ? `Every ${parsed.recurring.intervalHours}h (${parsed.recurring.windowStart}-${parsed.recurring.windowEnd})`
                  : parsed.recurring.type}
              </span>
            )}
          </div>
        )}

        {/* Quick sample inspiration pills if input is empty and focused */}
        {isFocused && !inputValue && (
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] text-slate-400 shrink-0">Quick suggestions:</span>
            {sampleInputs.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setInputValue(sample)}
                className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0 text-[11px] transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};

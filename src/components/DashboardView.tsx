import React, { useState, useRef } from 'react';
import {
  RotateCcw,
  Clock,
  Mic,
  Calendar,
  ListTodo,
  Zap,
  Plus,
  ArrowRight,
  StickyNote,
} from 'lucide-react';
import { Category, Priority, Task, UserProfile } from '../types';
import { TactileTaskRow } from './TactileTaskRow';
import { parseNaturalTaskInput, formatDateToYYYYMMDD } from '../utils/naturalInput';

interface DashboardViewProps {
  tasks: Task[];
  categories: Category[];
  profile: UserProfile;
  onFilterStatus: (status: 'all' | 'pending' | 'completed' | 'rolled_over') => void;
  onFilterPriority: (priority: 'all' | Priority) => void;
  onNavigateToView: (view: any) => void;
  onToggleComplete: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask?: (taskId: string) => void;
  onDuplicateTask?: (task: Task) => void;
  onToggleSubtask?: (task: Task, subtaskId: string) => void;
  onAddTask: (newTask: Omit<Task, 'id' | 'createdAt'>) => void;
  onOpenTaskModal?: () => void;
  onOpenVoiceTaskModal?: () => void;
  onOpenQuickVoiceNote?: () => void;
  userId: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  categories,
  profile,
  onFilterStatus,
  onNavigateToView,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onToggleSubtask,
  onAddTask,
  onOpenTaskModal,
  onOpenVoiceTaskModal,
  onOpenQuickVoiceNote,
  userId,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [showInlineQuickInput, setShowInlineQuickInput] = useState(false);
  const quickInputRef = useRef<HTMLInputElement>(null);

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const rolledOverTasks = tasks.filter((t) => t.status === 'pending' && t.isRolledOver);

  const todayStr = formatDateToYYYYMMDD(new Date());
  const todayDueTasks = pendingTasks.filter((t) => t.dueDate === todayStr);

  // Personalized Greeting & Date matching Screenshot 2
  const firstName = (profile.name || 'there').trim().split(' ')[0] || 'there';
  const now = new Date();
  const hour = now.getHours();
  const greetingPrefix =
    hour < 12 ? 'Good morning,' : hour < 17 ? 'Good afternoon,' : 'Good evening,';

  const formattedDateLine = React.useMemo(() => {
    const weekday = now.toLocaleDateString('en-US', { weekday: 'short' });
    const day = now.getDate();
    const month = now.toLocaleDateString('en-US', { month: 'long' });
    return `${weekday}, ${day} ${month}`;
  }, []);

  // Active queue tasks: only pending tasks
  const queueTasks = React.useMemo(() => {
    return tasks
      .filter((t) => t.status === 'pending')
      .sort((a, b) => {
        if (a.isRolledOver !== b.isRolledOver) {
          return a.isRolledOver ? -1 : 1;
        }
        const timeA = `${a.dueDate} ${a.dueTime || '23:59'}`;
        const timeB = `${b.dueDate} ${b.dueTime || '23:59'}`;
        return timeA.localeCompare(timeB);
      });
  }, [tasks]);

  // Top focus task for Today's Focus card
  const focusTask = React.useMemo(() => {
    if (todayDueTasks.length > 0) {
      return [...todayDueTasks].sort((a, b) => {
        const pOrder: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
        const pDiff = (pOrder[b.priority] || 0) - (pOrder[a.priority] || 0);
        if (pDiff !== 0) return pDiff;
        return (a.dueTime || '23:59').localeCompare(b.dueTime || '23:59');
      })[0];
    }
    return null;
  }, [todayDueTasks]);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    const parsed = parseNaturalTaskInput(quickInput, categories);

    let categoryId = categories[0]?.id || 'cat-work';
    if (parsed?.categoryName) {
      const match = categories.find(
        (c) => c.name.toLowerCase() === parsed.categoryName?.toLowerCase()
      );
      if (match) categoryId = match.id;
    }

    onAddTask({
      title: parsed?.title || quickInput.trim(),
      dueDate: parsed?.dueDate || todayStr,
      dueTime: parsed?.dueTime,
      status: 'pending',
      priority: parsed?.priority || 'medium',
      categoryId,
      rolloverCount: 0,
      isRolledOver: false,
      recurring: parsed?.recurring,
      reminders: parsed?.dueTime
        ? [{ id: `rem-${Date.now()}`, time: parsed.dueTime, type: 'specific_time' }]
        : [],
      subtasks: [],
      userId,
    });

    setQuickInput('');
    setShowInlineQuickInput(false);
  };

  const triggerQuickInput = () => {
    setShowInlineQuickInput(true);
    setTimeout(() => {
      quickInputRef.current?.focus();
    }, 50);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Personalized Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#18183A] dark:text-white leading-tight">
            {greetingPrefix}{' '}
            <span className="text-[#6D4AFF] dark:text-[#A995FF]">{firstName}</span>
          </h1>
          <div className="flex items-center gap-1.5 mt-1 text-xs sm:text-sm font-medium text-[#6E7187] dark:text-slate-400">
            <Calendar className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#A995FF] shrink-0" />
            <span className="tabular-nums">{formattedDateLine}</span>
          </div>
        </div>
      </div>

      {/* 2. TODAY'S FOCUS Card */}
      <div
        onClick={() => (focusTask ? onEditTask(focusTask) : onNavigateToView('today'))}
        className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 allspace-card flex items-center justify-between gap-4 cursor-pointer hover:border-[#6D4AFF]/40 transition-all"
      >
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#8D90A6] dark:text-slate-400">
              TODAY&apos;S FOCUS
            </p>
            {focusTask ? (
              <>
                <h2 className="text-sm sm:text-base font-extrabold text-[#18183A] dark:text-white truncate mt-0.5">
                  {focusTask.title}
                </h2>
                <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-0.5 tabular-nums">
                  {focusTask.dueTime ? `Scheduled at ${focusTask.dueTime}` : 'Scheduled for today'}
                  {todayDueTasks.length > 1 ? ` · +${todayDueTasks.length - 1} more due today` : ''}
                </p>
              </>
            ) : (
              <>
                <h2 className="text-base sm:text-lg font-extrabold text-[#18183A] dark:text-white mt-0.5">
                  Nothing planned yet
                </h2>
                <p className="text-xs text-[#6E7187] dark:text-slate-400">
                  Start with something simple
                </p>
              </>
            )}
          </div>
        </div>

        <ArrowRight className="w-4 h-4 text-[#8D90A6] shrink-0 hidden sm:block" />
      </div>

      {/* Rolled Over Notification Notice (if any) */}
      {rolledOverTasks.length > 0 && (
        <div
          id="banner-rolled-over"
          onClick={() => onFilterStatus('rolled_over')}
          className="cursor-pointer py-3 px-4 rounded-2xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300 font-medium transition-all hover:bg-amber-500/15"
        >
          <div className="flex items-center gap-2">
            <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span className="font-semibold">
              {rolledOverTasks.length} task{rolledOverTasks.length > 1 ? 's' : ''} rolled over to today
            </span>
          </div>
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 underline">
            View queue &rarr;
          </span>
        </div>
      )}

      {/* 3. Main Responsive 2-Column Desktop / Stacked Mobile Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Primary Column: Task Queue or "Your day is clear" Empty Card */}
        <div className="lg:col-span-8">
          {queueTasks.length === 0 ? (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 allspace-card text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center mx-auto">
                <ListTodo className="w-7 h-7" />
              </div>

              <div>
                <h3 className="text-lg font-extrabold text-[#18183A] dark:text-white">
                  Your day is clear
                </h3>
                <p className="text-xs sm:text-sm text-[#6E7187] dark:text-slate-400 mt-1">
                  Add the first thing you want to get done.
                </p>
              </div>

              <button
                type="button"
                onClick={() => (onOpenTaskModal ? onOpenTaskModal() : triggerQuickInput())}
                className="w-full py-3.5 px-4 rounded-2xl border-2 border-[#6D4AFF] text-[#6D4AFF] dark:text-[#A995FF] dark:border-[#8D72FF] hover:bg-[#EFEAFF]/60 dark:hover:bg-[#6D4AFF]/15 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-99 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add first task</span>
              </button>

              {/* Inline quick input when toggled by "Quick" tile */}
              {showInlineQuickInput && (
                <form onSubmit={handleQuickAddSubmit} className="animate-in fade-in duration-150">
                  <div className="flex items-center gap-2">
                    <input
                      ref={quickInputRef}
                      type="text"
                      value={quickInput}
                      onChange={(e) => setQuickInput(e.target.value)}
                      placeholder="e.g. Call Alex tomorrow at 3pm #work !high"
                      className="flex-1 px-3.5 py-2.5 text-xs bg-[#F7F5FC] dark:bg-slate-800 border border-[#DFDAEF] dark:border-slate-700 rounded-2xl text-[#18183A] dark:text-white placeholder-[#8D90A6] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30 focus:border-[#6D4AFF]"
                    />
                    <button
                      type="submit"
                      disabled={!quickInput.trim()}
                      className="px-4 py-2.5 text-xs font-bold rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white disabled:opacity-40 transition-all cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </form>
              )}

              {/* 3 Quick Action Tiles */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={triggerQuickInput}
                  className="min-w-0 px-2 py-3 sm:p-3 rounded-2xl border border-[#ECE8F6] dark:border-slate-800 bg-white dark:bg-slate-800/50 hover:border-[#6D4AFF]/40 hover:bg-[#F7F5FC] dark:hover:bg-slate-800 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-all cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#18183A] dark:text-white truncate max-w-full">
                    Quick
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenVoiceTaskModal?.()}
                  className="min-w-0 px-2 py-3 sm:p-3 rounded-2xl border border-[#ECE8F6] dark:border-slate-800 bg-white dark:bg-slate-800/50 hover:border-[#6D4AFF]/40 hover:bg-[#F7F5FC] dark:hover:bg-slate-800 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-all cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                    <Mic className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#18183A] dark:text-white truncate max-w-full">
                    Voice
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateToView('calendar')}
                  className="min-w-0 px-2 py-3 sm:p-3 rounded-2xl border border-[#ECE8F6] dark:border-slate-800 bg-white dark:bg-slate-800/50 hover:border-[#6D4AFF]/40 hover:bg-[#F7F5FC] dark:hover:bg-slate-800 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 transition-all cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-bold text-[#18183A] dark:text-white truncate max-w-full">
                    Calendar
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 overflow-hidden allspace-card">
              {/* Section Header */}
              <div className="py-3.5 px-4 sm:px-5 border-b border-[#F1EEF9] dark:border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#18183A] dark:text-white tracking-tight">
                    Task Queue
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] tabular-nums">
                    {queueTasks.length}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigateToView('planner')}
                    className="text-xs font-bold text-[#6D4AFF] dark:text-[#A995FF] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Day Planner</span>
                  </button>
                </div>
              </div>

              {/* Task List */}
              <div className="divide-y divide-[#F1EEF9] dark:divide-slate-800/60">
                {queueTasks.map((task) => (
                  <TactileTaskRow
                    key={task.id}
                    task={task}
                    category={categories.find((c) => c.id === task.categoryId)}
                    onToggleComplete={onToggleComplete}
                    onEditTask={onEditTask}
                    onDeleteTask={onDeleteTask}
                    onDuplicateTask={onDuplicateTask}
                    onToggleSubtask={onToggleSubtask}
                  />
                ))}
              </div>

              {/* Inline Quick Add Footer */}
              <form
                onSubmit={handleQuickAddSubmit}
                className="p-3.5 border-t border-[#F1EEF9] dark:border-slate-800/80 bg-[#FAF8FE] dark:bg-slate-900/40"
              >
                <div className="flex items-center gap-2">
                  <input
                    ref={quickInputRef}
                    type="text"
                    value={quickInput}
                    onChange={(e) => setQuickInput(e.target.value)}
                    placeholder="What needs doing? (e.g. Call Alex tomorrow at 3pm #work !high)"
                    className="flex-1 px-3.5 py-2.5 text-xs bg-white dark:bg-slate-800 border border-[#DFDAEF] dark:border-slate-700 rounded-2xl text-[#18183A] dark:text-white placeholder-[#8D90A6] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/25 focus:border-[#6D4AFF]"
                  />
                  {onOpenVoiceTaskModal && (
                    <button
                      type="button"
                      onClick={onOpenVoiceTaskModal}
                      className="w-9 h-9 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] hover:bg-[#E4DCFF] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      title="Voice Input"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!quickInput.trim()}
                    className="px-4 py-2.5 text-xs font-bold rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white disabled:opacity-40 transition-all cursor-pointer shrink-0"
                  >
                    + Add
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Right Column (Desktop Companion / Mobile Summary Strip) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Metric Summary Cards (NO circular SVG % ring on Open Tasks) */}
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
            {/* Open Tasks */}
            <div
              id="stat-open-tasks"
              onClick={() => onFilterStatus('pending')}
              className="p-4 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 allspace-card cursor-pointer hover:border-[#6D4AFF]/40 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-1"
            >
              <span className="text-[10px] sm:text-xs font-bold text-[#8D90A6] dark:text-slate-400 uppercase tracking-wider">
                Open Tasks
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-[#18183A] dark:text-white tracking-tight tabular-nums">
                {pendingTasks.length}
              </span>
            </div>

            {/* Due Today */}
            <div
              id="stat-due-today"
              onClick={() => onNavigateToView('today')}
              className="p-4 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 allspace-card cursor-pointer hover:border-[#6D4AFF]/40 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-1"
            >
              <span className="text-[10px] sm:text-xs font-bold text-[#8D90A6] dark:text-slate-400 uppercase tracking-wider">
                Due Today
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-[#6D4AFF] dark:text-[#A995FF] tracking-tight tabular-nums">
                {todayDueTasks.length}
              </span>
            </div>

            {/* Completed */}
            <div
              id="stat-completed"
              onClick={() => onFilterStatus('completed')}
              className="p-4 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 allspace-card cursor-pointer hover:border-emerald-500/40 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-1"
            >
              <span className="text-[10px] sm:text-xs font-bold text-[#8D90A6] dark:text-slate-400 uppercase tracking-wider">
                Completed
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight tabular-nums">
                {completedTasks.length}
              </span>
            </div>
          </div>

          {/* Desktop Quick Shortcuts Card */}
          <div className="hidden lg:block p-4 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 allspace-card space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8D90A6] dark:text-slate-400 px-1">
              Quick Actions
            </p>
            <button
              type="button"
              onClick={() => onNavigateToView('calendar')}
              className="w-full p-2.5 rounded-2xl hover:bg-[#F7F5FC] dark:hover:bg-slate-800/60 flex items-center justify-between transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </span>
                <span className="text-xs font-bold text-[#18183A] dark:text-white">
                  Planner & Timeline
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#8D90A6]" />
            </button>

            {onOpenQuickVoiceNote && (
              <button
                type="button"
                onClick={onOpenQuickVoiceNote}
                className="w-full p-2.5 rounded-2xl hover:bg-[#F7F5FC] dark:hover:bg-slate-800/60 flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center">
                    <StickyNote className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-[#18183A] dark:text-white">
                    Quick Voice Note
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#8D90A6]" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

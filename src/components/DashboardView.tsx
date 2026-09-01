import React, { useState } from 'react';
import {
  RotateCcw,
  Clock,
  Zap,
} from 'lucide-react';
import { Category, Habit, Priority, Task, UserProfile } from '../types';
import { TactileTaskRow } from './TactileTaskRow';
import { parseNaturalTaskInput, formatDateToYYYYMMDD } from '../utils/naturalInput';

interface DashboardViewProps {
  tasks: Task[];
  categories: Category[];
  habits?: Habit[];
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
  onOpenVoiceTaskModal?: () => void;
  onOpenQuickVoiceNote?: () => void;
  userId: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  categories,
  habits = [],
  profile,
  onFilterStatus,
  onFilterPriority,
  onNavigateToView,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onToggleSubtask,
  onAddTask,
  onOpenVoiceTaskModal,
  onOpenQuickVoiceNote,
  userId,
}) => {
  const [quickInput, setQuickInput] = useState('');

  // 1. Calculate metrics
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const rolledOverTasks = tasks.filter((t) => t.status === 'pending' && t.isRolledOver);

  const todayStr = formatDateToYYYYMMDD(new Date());
  const todayDueTasks = pendingTasks.filter((t) => t.dueDate === todayStr);
  const todayAllTasks = tasks.filter((t) => t.dueDate === todayStr);
  const todayCompletedTasks = todayAllTasks.filter((t) => t.status === 'completed');

  // Calculate completion percentage for the current day
  const todayCompletionRate =
    todayAllTasks.length > 0
      ? Math.round((todayCompletedTasks.length / todayAllTasks.length) * 100)
      : totalTasks > 0
      ? Math.round((completedTasks.length / totalTasks) * 100)
      : 0;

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

  // Handle inline quick add submit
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
  };

  const totalStreakDays = habits.reduce((acc, h) => acc + h.streak, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. iOS Widget-Style Metric Cards */}
      <div className="grid grid-cols-3 gap-3">
        {/* Metric 1: Open Tasks with Circular Indicator */}
        <div
          id="stat-open-tasks"
          onClick={() => onFilterStatus('pending')}
          title={`Today's Task Completion: ${todayCompletionRate}% (${todayCompletedTasks.length}/${todayAllTasks.length} tasks completed today)`}
          className="p-3.5 sm:p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs cursor-pointer hover:border-[#007AFF]/40 transition-all flex items-center justify-between"
        >
          <div>
            <span className="text-[10px] sm:text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
              Open Tasks
            </span>
            <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5 block">
              {pendingTasks.length}
            </span>
          </div>

          <div className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                className="stroke-slate-100 dark:stroke-slate-800"
                strokeWidth="3.5"
              />
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                className="stroke-[#007AFF] dark:stroke-[#0A84FF] transition-all duration-500 ease-out"
                strokeWidth="3.5"
                strokeDasharray={`${2 * Math.PI * 14}`}
                strokeDashoffset={`${2 * Math.PI * 14 * (1 - Math.min(100, Math.max(0, todayCompletionRate)) / 100)}`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-slate-700 dark:text-slate-300">
              {todayCompletionRate}%
            </span>
          </div>
        </div>

        {/* Metric 2: Due Today */}
        <div
          id="stat-due-today"
          onClick={() => onNavigateToView('today')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs cursor-pointer hover:border-[#007AFF]/40 transition-all flex flex-col justify-between"
        >
          <span className="text-[10px] sm:text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
            Due Today
          </span>
          <div className="flex items-baseline justify-between mt-0.5">
            <span className="text-xl sm:text-2xl font-bold text-[#007AFF] dark:text-[#0A84FF] tracking-tight">
              {todayDueTasks.length}
            </span>
            <span className="text-[11px] text-slate-400 hidden sm:inline font-medium">scheduled</span>
          </div>
        </div>

        {/* Metric 3: Habits & Streaks */}
        <div
          id="stat-habits"
          onClick={() => onNavigateToView('habits')}
          className="p-3.5 sm:p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs cursor-pointer hover:border-orange-500/40 transition-all flex flex-col justify-between"
        >
          <span className="text-[10px] sm:text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
            Habit Streak
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Zap className="w-4 h-4 text-orange-500 fill-orange-500/20" />
            <span className="text-xl sm:text-2xl font-bold text-orange-600 dark:text-orange-400 tracking-tight">
              {totalStreakDays}d
            </span>
          </div>
        </div>
      </div>

      {/* Rolled Over Notification Notice (if any) */}
      {rolledOverTasks.length > 0 && (
        <div
          id="banner-rolled-over"
          onClick={() => onFilterStatus('rolled_over')}
          className="cursor-pointer py-2.5 px-4 rounded-2xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300 font-medium transition-all hover:bg-amber-500/15"
        >
          <div className="flex items-center gap-2">
            <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span className="font-semibold">
              {rolledOverTasks.length} task{rolledOverTasks.length > 1 ? 's' : ''} rolled over to today
            </span>
          </div>
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 underline">View queue &rarr;</span>
        </div>
      )}

      {/* 2. Task Queue Section */}
      <div className="border border-slate-200/80 dark:border-slate-800/80 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md overflow-hidden shadow-xs">
        {/* Section Header */}
        <div className="py-3 px-4 sm:px-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
              Task Queue
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {queueTasks.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToView('planner')}
            className="text-xs font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Day Planner</span>
          </button>
        </div>

        {/* Task List */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
          {queueTasks.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                No tasks in queue
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Type in the box below to add your first task
              </p>
            </div>
          ) : (
            queueTasks.map((task) => (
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
            ))
          )}
        </div>

        {/* Inline Quick Add Footer */}
        <form onSubmit={handleQuickAddSubmit} className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="What needs doing? (e.g. Call Alex tomorrow at 3pm #work !high)"
              className="flex-1 px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
            />
            {onOpenVoiceTaskModal && (
              <button
                type="button"
                onClick={onOpenVoiceTaskModal}
                className="p-2 rounded-xl bg-blue-500/10 text-[#007AFF] hover:bg-blue-500/20 transition-colors cursor-pointer"
                title="Voice Input"
              >
                <Zap className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              disabled={!quickInput.trim()}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#007AFF] hover:bg-[#0066d6] text-white disabled:opacity-40 transition-all cursor-pointer"
            >
              + Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

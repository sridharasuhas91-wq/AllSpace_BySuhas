import React, { useState } from 'react';
import {
  Plus,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Filter,
  Check,
  Mic,
  Clock,
  Flame,
  Calendar,
} from 'lucide-react';
import { Category, Habit, Priority, Task, UserProfile } from '../types';
import { TactileTaskRow } from './TactileTaskRow';
import { parseNaturalTaskInput, formatDateToYYYYMMDD } from '../utils/naturalInput';
import { DailyBriefingCard } from './DailyBriefingCard';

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

  const streakPercent = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 84;

  // Active queue tasks: only pending tasks (completed tasks are archived to Completed view)
  // Sorted by rollover, due time, and priority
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

  // Dynamic focus headline based on pending tasks count
  const headlineText = React.useMemo(() => {
    if (pendingTasks.length === 0) return 'All caught up.';
    if (pendingTasks.length === 1) return 'Ship the next one.';
    if (pendingTasks.length === 2) return 'Ship the next two.';
    if (pendingTasks.length === 3) return 'Ship the next three.';
    return `Ship the next ${pendingTasks.length}.`;
  }, [pendingTasks.length]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
      {/* 1. Daily Morning Briefing & AI Coach Card */}
      <DailyBriefingCard
        tasks={tasks}
        categories={categories}
        habits={habits}
        profile={profile}
        onNavigateToView={onNavigateToView}
        onOpenQuickVoiceNote={onOpenQuickVoiceNote}
        onOpenTimeBlocking={() => onNavigateToView('planner')}
      />

      {/* 2. Compact Minimalist Metric KPI Card */}
      <div className="flex justify-center">
        <div className="max-w-xl w-full grid grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 overflow-hidden divide-x divide-slate-200 dark:divide-slate-800 shadow-2xs">
          {/* Metric 1: Open Tasks with Circular Progress Indicator */}
          <div
            id="stat-open-tasks"
            onClick={() => onFilterStatus('pending')}
            title={`Today's Task Completion: ${todayCompletionRate}% (${todayCompletedTasks.length}/${todayAllTasks.length} tasks completed today)`}
            className="py-2.5 px-2 sm:py-3 sm:px-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-center justify-center gap-1.5 sm:gap-2.5"
          >
            {/* Circular Progress Indicator for Today's Tasks */}
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                {/* Background track */}
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeWidth="3.5"
                />
                {/* Animated colored progress stroke */}
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  className="stroke-[#3D75DE] dark:stroke-blue-400 transition-all duration-500 ease-out"
                  strokeWidth="3.5"
                  strokeDasharray={`${2 * Math.PI * 14}`}
                  strokeDashoffset={`${2 * Math.PI * 14 * (1 - Math.min(100, Math.max(0, todayCompletionRate)) / 100)}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[8px] sm:text-[10px] font-bold text-slate-800 dark:text-slate-200">
                {todayCompletionRate}%
              </span>
            </div>

            <div className="text-left min-w-0">
              <div className="text-base sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
                {pendingTasks.length}
              </div>
              <div className="mt-0.5 text-[8px] sm:text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-tight sm:tracking-wider font-bold whitespace-nowrap leading-tight">
                OPEN TASKS
              </div>
            </div>
          </div>

          {/* Metric 2: Due Today */}
          <div
            id="stat-due-today"
            onClick={() => onNavigateToView('today')}
            className="py-2.5 px-3 sm:py-3 sm:px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-center flex flex-col justify-center items-center"
          >
            <div className="text-lg sm:text-xl font-bold text-[#3D75DE] dark:text-blue-400 tracking-tight leading-tight">
              {todayDueTasks.length}
            </div>
            <div className="mt-0.5 text-[8px] sm:text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold leading-tight">
              DUE TODAY
            </div>
          </div>

          {/* Metric 3: Habits & Streaks */}
          <div
            id="stat-habits"
            onClick={() => onNavigateToView('habits')}
            className="py-2.5 px-3 sm:py-3 sm:px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-center flex flex-col justify-center items-center"
          >
            <div className="text-lg sm:text-xl font-bold text-orange-500 tracking-tight leading-tight flex items-center gap-1">
              <Flame className="w-4 h-4 fill-current" />
              <span>{habits.reduce((acc, h) => acc + h.streak, 0)}d</span>
            </div>
            <div className="mt-0.5 text-[8px] sm:text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold leading-tight">
              HABIT STREAK
            </div>
          </div>
        </div>
      </div>

      {/* Rolled Over Notification Notice (if any) */}
      {rolledOverTasks.length > 0 && (
        <div
          id="banner-rolled-over"
          onClick={() => onFilterStatus('rolled_over')}
          className="cursor-pointer py-2.5 px-4 rounded-xl bg-red-50/80 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center justify-between text-xs text-red-700 dark:text-red-300 font-medium transition-all hover:bg-red-100/70"
        >
          <div className="flex items-center gap-2">
            <RotateCcw className="w-3.5 h-3.5 text-red-500" />
            <span className="font-semibold">
              {rolledOverTasks.length} task{rolledOverTasks.length > 1 ? 's' : ''} rolled over to today
            </span>
          </div>
          <span className="text-[11px] uppercase tracking-wider underline">View &rarr;</span>
        </div>
      )}

      {/* 3. Task Queue Section */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
        {/* Section Header: '01 Task queue' + 'ITEMS' */}
        <div className="py-3 px-4 sm:px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#3D75DE] dark:text-blue-400">
              01
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
              Task queue
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateToView('planner')}
              className="text-xs font-semibold text-[#3D75DE] dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Day Planner</span>
            </button>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold">
              {queueTasks.length} {queueTasks.length === 1 ? 'ITEM' : 'ITEMS'}
            </span>
          </div>
        </div>

        {/* Task Items List */}
        <div>
          {queueTasks.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No tasks in queue
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Type in the box below to add your first task
              </p>
            </div>
          ) : (
            queueTasks.map((task) => {
              const category = categories.find((c) => c.id === task.categoryId);
              return (
                <TactileTaskRow
                  key={task.id}
                  task={task}
                  category={category}
                  onToggleComplete={onToggleComplete}
                  onEditTask={onEditTask}
                  onDeleteTask={onDeleteTask}
                  onDuplicateTask={onDuplicateTask}
                  onToggleSubtask={onToggleSubtask}
                />
              );
            })
          )}
        </div>

        {/* Inline Quick Add Input at bottom of queue */}
        <form onSubmit={handleQuickAddSubmit} className="p-3 bg-slate-50/40 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <input
              id="inline-task-input"
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="What needs doing? (e.g. Call Alex tomorrow at 3pm #work)"
              className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#3D75DE] transition-all font-medium"
            />
            {onOpenVoiceTaskModal && (
              <button
                type="button"
                onClick={onOpenVoiceTaskModal}
                title="Speak to create tasks with Gemini AI"
                className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-[#3D75DE] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 transition-all shrink-0 flex items-center justify-center"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={!quickInput.trim()}
              className="px-3.5 py-2 text-xs font-bold uppercase rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0 flex items-center gap-1 shadow-2xs"
            >
              <Plus className="w-3 h-3 stroke-[2.5]" />
              <span>ADD</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

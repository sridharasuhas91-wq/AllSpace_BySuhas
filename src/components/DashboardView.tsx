import React, { useState } from 'react';
import {
  Plus,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Filter,
  Check,
} from 'lucide-react';
import { Category, Priority, Task } from '../types';
import { TactileTaskRow } from './TactileTaskRow';
import { parseNaturalTaskInput, formatDateToYYYYMMDD } from '../utils/naturalInput';

interface DashboardViewProps {
  tasks: Task[];
  categories: Category[];
  onFilterStatus: (status: 'all' | 'pending' | 'completed' | 'rolled_over') => void;
  onFilterPriority: (priority: 'all' | Priority) => void;
  onNavigateToView: (view: any) => void;
  onToggleComplete: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask?: (taskId: string) => void;
  onDuplicateTask?: (task: Task) => void;
  onToggleSubtask?: (task: Task, subtaskId: string) => void;
  onAddTask: (newTask: Omit<Task, 'id' | 'createdAt'>) => void;
  userId: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  categories,
  onFilterStatus,
  onFilterPriority,
  onNavigateToView,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onToggleSubtask,
  onAddTask,
  userId,
}) => {
  const [quickInput, setQuickInput] = useState('');

  // 1. Calculate metrics
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const rolledOverTasks = tasks.filter((t) => t.status === 'pending' && t.isRolledOver);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayDueTasks = pendingTasks.filter((t) => t.dueDate === todayStr);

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
      {/* 1. Hero / Daily Brief Section - Centered in middle of screen */}
      <div className="text-center">
        <div className="text-[10px] sm:text-[11px] font-mono font-semibold text-[#00A86B] dark:text-emerald-400 uppercase tracking-widest mb-1">
          DAILY BRIEF
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
          {headlineText}
        </h1>
      </div>

      {/* 2. Compact Minimalist Metric KPI Card - Aligned in the middle of screen */}
      <div className="flex justify-center">
        <div className="max-w-md w-full grid grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden divide-x divide-slate-200 dark:divide-slate-800 shadow-2xs">
          {/* Metric 1: Open Tasks */}
          <div
            id="stat-open-tasks"
            onClick={() => onFilterStatus('pending')}
            className="py-2.5 px-3 sm:py-3 sm:px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-center"
          >
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {pendingTasks.length}
            </div>
            <div className="mt-0.5 text-[9px] sm:text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
              OPEN TASKS
            </div>
          </div>

          {/* Metric 2: Due Today */}
          <div
            id="stat-due-today"
            onClick={() => onNavigateToView('today')}
            className="py-2.5 px-3 sm:py-3 sm:px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-center"
          >
            <div className="text-xl sm:text-2xl font-bold text-[#00A86B] dark:text-emerald-400 tracking-tight">
              {todayDueTasks.length}
            </div>
            <div className="mt-0.5 text-[9px] sm:text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
              DUE TODAY
            </div>
          </div>

          {/* Metric 3: Streak / Completion */}
          <div
            id="stat-streak"
            onClick={() => onNavigateToView('completed')}
            className="py-2.5 px-3 sm:py-3 sm:px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-center"
          >
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {streakPercent}<span className="text-sm sm:text-base font-semibold text-slate-400">%</span>
            </div>
            <div className="mt-0.5 text-[9px] sm:text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
              STREAK
            </div>
          </div>
        </div>
      </div>

      {/* Rolled Over Notification Notice (if any) */}
      {rolledOverTasks.length > 0 && (
        <div
          id="banner-rolled-over"
          onClick={() => onFilterStatus('rolled_over')}
          className="cursor-pointer py-2.5 px-4 rounded-lg bg-red-50/80 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center justify-between text-xs text-red-700 dark:text-red-300 font-mono transition-all hover:bg-red-100/70"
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

      {/* 3. Task Queue Section matching screenshot */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
        {/* Section Header: '01 Task queue' + '5 ITEMS' */}
        <div className="py-3 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#00A86B] dark:text-emerald-400">
              01
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">
              Task queue
            </span>
          </div>

          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
            {queueTasks.length} {queueTasks.length === 1 ? 'ITEM' : 'ITEMS'}
          </span>
        </div>

        {/* Task Items List */}
        <div>
          {queueTasks.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No tasks in queue
              </p>
              <p className="text-xs text-slate-400 font-mono mt-1">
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

        {/* Inline Quick Add Input at bottom of queue matching screenshot */}
        <form onSubmit={handleQuickAddSubmit} className="p-3 bg-slate-50/40 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <input
              id="inline-task-input"
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="What needs doing?"
              className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-all font-sans"
            />
            <button
              type="submit"
              disabled={!quickInput.trim()}
              className="px-3.5 py-2 text-xs font-mono font-bold uppercase rounded-lg bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all shrink-0 flex items-center gap-1"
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

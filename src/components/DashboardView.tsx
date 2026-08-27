import React from 'react';
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  ListTodo,
  TrendingUp,
  AlertCircle,
  Calendar,
  Flame,
  ArrowUpRight,
  Shield,
  Plus,
} from 'lucide-react';
import { Category, Priority, Task } from '../types';
import { getRolloverDisplayInfo } from '../utils/rollover';

interface DashboardViewProps {
  tasks: Task[];
  categories: Category[];
  onFilterStatus: (status: 'all' | 'pending' | 'completed' | 'rolled_over') => void;
  onFilterPriority: (priority: 'all' | Priority) => void;
  onFilterCategory: (categoryId: string) => void;
  onNavigateToView: (view: any) => void;
  onToggleComplete: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onOpenQuickAdd: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  categories,
  onFilterStatus,
  onFilterPriority,
  onFilterCategory,
  onNavigateToView,
  onToggleComplete,
  onEditTask,
  onOpenQuickAdd,
}) => {
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const rolledOverTasks = tasks.filter((t) => t.status === 'pending' && t.isRolledOver);

  const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter((t) => t.dueDate === todayStr);

  const highPriorityTasks = pendingTasks.filter((t) => t.priority === 'high');
  const mediumPriorityTasks = pendingTasks.filter((t) => t.priority === 'medium');
  const lowPriorityTasks = pendingTasks.filter((t) => t.priority === 'low');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner if Rolled Over Tasks exist */}
      {rolledOverTasks.length > 0 && (
        <div
          id="banner-rolled-over"
          onClick={() => onFilterStatus('rolled_over')}
          className="cursor-pointer p-4 rounded-2xl bg-gradient-to-r from-red-500/10 via-red-500/5 to-transparent border border-red-500/30 flex items-center justify-between gap-4 hover:border-red-500/50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-red-500/20 group-hover:scale-105 transition-transform">
              <RotateCcw className="w-5 h-5 animate-spin-reverse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                <span>Smart Rollover Active</span>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-full bg-red-500 text-white">
                  {rolledOverTasks.length} {rolledOverTasks.length === 1 ? 'Task' : 'Tasks'}
                </span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Incomplete tasks from previous days were automatically moved to today so you never lose momentum.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 group-hover:translate-x-1 transition-transform shrink-0">
            <span>View Tasks</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* 4 Clickable Metric KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Tasks */}
        <div
          id="card-stat-total"
          onClick={() => onFilterStatus('all')}
          className="group relative cursor-pointer p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#3D75DE] dark:hover:border-[#3D75DE] shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Tasks
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] flex items-center justify-center group-hover:scale-110 transition-transform">
              <ListTodo className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {totalTasks}
            </span>
            <span className="text-[11px] text-slate-400 font-medium group-hover:text-[#3D75DE] transition-colors">
              Click to view &rarr;
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-[#3D75DE] rounded-full" style={{ width: '100%' }} />
          </div>
        </div>

        {/* Pending */}
        <div
          id="card-stat-pending"
          onClick={() => onFilterStatus('pending')}
          className="group relative cursor-pointer p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-500 shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Pending
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {pendingTasks.length}
            </span>
            <span className="text-[11px] text-slate-400 font-medium group-hover:text-amber-500 transition-colors">
              {totalTasks > 0 ? `${Math.round((pendingTasks.length / totalTasks) * 100)}% active` : '0%'}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${totalTasks > 0 ? (pendingTasks.length / totalTasks) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Completed */}
        <div
          id="card-stat-completed"
          onClick={() => onFilterStatus('completed')}
          className="group relative cursor-pointer p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Completed
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {completedTasks.length}
            </span>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              {completionRate}% done
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* Rolled Over */}
        <div
          id="card-stat-rolled-over"
          onClick={() => onFilterStatus('rolled_over')}
          className="group relative cursor-pointer p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-red-500 dark:hover:border-red-500 shadow-xs hover:shadow-md transition-all active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Rolled Over
              </span>
              {rolledOverTasks.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              )}
            </div>
            <div className="w-8 h-8 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-red-600 dark:text-red-400">
              {rolledOverTasks.length}
            </span>
            <span className="text-[11px] text-red-500 font-bold">
              {rolledOverTasks.length > 0 ? 'Action Needed' : 'All Clear'}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-red-500 rounded-full transition-all duration-500"
              style={{
                width: `${
                  pendingTasks.length > 0
                    ? Math.min(100, (rolledOverTasks.length / pendingTasks.length) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Mid-Row: Priority distribution + Productivity ring & Category highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Productivity Completion Gauge */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#3D75DE]" />
                Daily Velocity
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-[#3D75DE]/10 text-[#3D75DE]">
                {completionRate}%
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {completionRate === 100 && totalTasks > 0
                ? '🎉 Amazing job! All tasks completed today.'
                : completionRate > 50
                ? '🔥 Great momentum! Keep going to finish the rest.'
                : '💪 Start checking off tasks to hit your daily goals.'}
            </p>
          </div>

          <div className="my-4 flex items-center gap-4">
            {/* Circular representation */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100 dark:text-slate-800"
                  strokeWidth="3.8"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#3D75DE]"
                  strokeDasharray={`${completionRate}, 100`}
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-extrabold text-sm text-slate-800 dark:text-slate-100">
                {completionRate}%
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-slate-600 dark:text-slate-400">{completedTasks.length} Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-slate-600 dark:text-slate-400">{pendingTasks.length} Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-slate-600 dark:text-slate-400">{rolledOverTasks.length} Rolled Over</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateToView('today')}
            className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors text-center"
          >
            Open Today's Schedule &rarr;
          </button>
        </div>

        {/* Priority Filter Breakdown */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-red-500" />
              Priority Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Click any priority level to filter pending tasks.
            </p>
          </div>

          <div className="space-y-2.5 my-3">
            {/* High */}
            <div
              onClick={() => onFilterPriority('high')}
              className="cursor-pointer p-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-center justify-between hover:scale-[1.01] transition-transform"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span className="text-xs font-bold text-red-700 dark:text-red-300">High Priority</span>
              </div>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-red-200 dark:bg-red-900 text-red-800 dark:text-red-200">
                {highPriorityTasks.length}
              </span>
            </div>

            {/* Medium */}
            <div
              onClick={() => onFilterPriority('medium')}
              className="cursor-pointer p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-center justify-between hover:scale-[1.01] transition-transform"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-xs font-bold text-amber-700 dark:text-amber-300">Medium Priority</span>
              </div>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200">
                {mediumPriorityTasks.length}
              </span>
            </div>

            {/* Low */}
            <div
              onClick={() => onFilterPriority('low')}
              className="cursor-pointer p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between hover:scale-[1.01] transition-transform"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Low Priority</span>
              </div>
              <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                {lowPriorityTasks.length}
              </span>
            </div>
          </div>

          <button
            onClick={() => onFilterPriority('all')}
            className="w-full py-1.5 text-center text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            Clear priority filter
          </button>
        </div>

        {/* Categories Quick Selector */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Categories</h3>
              <button
                onClick={() => onNavigateToView('categories')}
                className="text-xs text-[#3D75DE] font-semibold hover:underline"
              >
                Manage
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Filter tasks by project & context.
            </p>
          </div>

          <div className="space-y-1.5 my-3 max-h-40 overflow-y-auto pr-1">
            {categories.slice(0, 5).map((cat) => {
              const catTasks = pendingTasks.filter((t) => t.categoryId === cat.id);
              return (
                <div
                  key={cat.id}
                  onClick={() => onFilterCategory(cat.id)}
                  className="cursor-pointer px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs transition-colors"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate">{cat.name}</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400">{catTasks.length}</span>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => onNavigateToView('vault')}
            className="w-full py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-indigo-100 transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            Open Document Vault
          </button>
        </div>
      </div>

      {/* Today's Tasks Interactive Section */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#3D75DE]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Today's Agenda ({todayTasks.length})
            </h3>
          </div>
          <button
            onClick={onOpenQuickAdd}
            className="text-xs text-[#3D75DE] font-semibold flex items-center gap-1 hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Task
          </button>
        </div>

        {todayTasks.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="text-xs text-slate-500">No tasks scheduled for today yet.</p>
            <button
              onClick={onOpenQuickAdd}
              className="mt-2 text-xs font-semibold text-[#3D75DE] hover:underline"
            >
              + Add a task for today
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {todayTasks.map((task) => {
              const rolloverInfo = getRolloverDisplayInfo(task);
              const cat = categories.find((c) => c.id === task.categoryId);

              return (
                <div
                  key={task.id}
                  className="py-3 flex items-center justify-between gap-3 group hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => onToggleComplete(task)}
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                        task.status === 'completed'
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-[#3D75DE]'
                      }`}
                    >
                      {task.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <div className="truncate cursor-pointer" onClick={() => onEditTask(task)}>
                      <p
                        className={`text-xs sm:text-sm font-semibold truncate ${
                          task.status === 'completed'
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                        {task.dueTime && (
                          <span className="text-slate-500 dark:text-slate-400">{task.dueTime}</span>
                        )}
                        {cat && (
                          <span
                            className="px-1.5 py-0.2 rounded text-[10px] font-medium"
                            style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                          >
                            {cat.name}
                          </span>
                        )}
                        {rolloverInfo && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-extrabold bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-400 border border-red-300 dark:border-red-800">
                            Rolled Over
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onEditTask(task)}
                    className="opacity-0 group-hover:opacity-100 text-xs text-slate-400 hover:text-[#3D75DE] transition-opacity"
                  >
                    Edit
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useMemo } from 'react';
import {
  Filter,
  ArrowUpDown,
  RotateCcw,
  CheckCircle2,
  Calendar,
  Sparkles,
  Inbox,
  Plus,
  Flame,
  Tag,
} from 'lucide-react';
import { ActiveView, Category, FilterOptions, Priority, Task } from '../types';
import { TactileTaskRow } from './TactileTaskRow';

interface TaskListViewProps {
  activeView: ActiveView;
  tasks: Task[];
  categories: Category[];
  filterOptions: FilterOptions;
  onUpdateFilter: (update: Partial<FilterOptions>) => void;
  onToggleComplete: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: Task) => void;
  onOpenQuickAdd: () => void;
}

export const TaskListView: React.FC<TaskListViewProps> = ({
  activeView,
  tasks,
  categories,
  filterOptions,
  onUpdateFilter,
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onOpenQuickAdd,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // 1. Filter tasks according to view and filter options
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Completed tasks only appear when actively viewing the 'completed' view or explicitly filtered for completed
      if (activeView !== 'completed' && filterOptions.status !== 'completed' && task.status === 'completed') {
        return false;
      }

      // View specific constraints
      if (activeView === 'today') {
        if (task.dueDate !== todayStr) return false;
      } else if (activeView === 'upcoming') {
        if (task.dueDate <= todayStr) return false;
      } else if (activeView === 'overdue') {
        if (!task.isRolledOver && task.dueDate >= todayStr) return false;
      } else if (activeView === 'completed') {
        if (task.status !== 'completed') return false;
      }

      // Filter: Search
      if (filterOptions.search.trim()) {
        const q = filterOptions.search.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(q);
        const matchesDesc = task.description?.toLowerCase().includes(q);
        const matchesSubtask = task.subtasks.some((st) => st.title.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesSubtask) return false;
      }

      // Filter: Status
      if (filterOptions.status === 'pending' && task.status !== 'pending') return false;
      if (filterOptions.status === 'completed' && task.status !== 'completed') return false;
      if (filterOptions.status === 'rolled_over' && (!task.isRolledOver || task.status !== 'pending')) {
        return false;
      }

      // Filter: Priority
      if (filterOptions.priority !== 'all' && task.priority !== filterOptions.priority) {
        return false;
      }

      // Filter: Category
      if (filterOptions.categoryId !== 'all' && task.categoryId !== filterOptions.categoryId) {
        return false;
      }

      return true;
    });
  }, [tasks, activeView, filterOptions, todayStr]);

  // 2. Sort tasks
  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      if (activeView !== 'completed') {
        if (a.status === 'completed' && b.status === 'pending') return 1;
        if (a.status === 'pending' && b.status === 'completed') return -1;
      }

      const { sortBy, sortOrder } = filterOptions;
      let cmp = 0;

      if (sortBy === 'dueDate') {
        const dateA = `${a.dueDate} ${a.dueTime || '23:59'}`;
        const dateB = `${b.dueDate} ${b.dueTime || '23:59'}`;
        cmp = dateA.localeCompare(dateB);
      } else if (sortBy === 'priority') {
        const weight: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
        cmp = weight[b.priority] - weight[a.priority];
      } else if (sortBy === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortBy === 'createdAt') {
        cmp = a.createdAt.localeCompare(b.createdAt);
      }

      return sortOrder === 'desc' ? -cmp : cmp;
    });
  }, [filteredTasks, filterOptions, activeView]);

  // 3. Group tasks into sections
  const groupedSections = useMemo(() => {
    const rolledOver: Task[] = [];
    const today: Task[] = [];
    const tomorrowTasks: Task[] = [];
    const upcoming: Task[] = [];
    const completed: Task[] = [];

    sortedTasks.forEach((task) => {
      if (task.status === 'completed') {
        completed.push(task);
      } else if (task.isRolledOver) {
        rolledOver.push(task);
      } else if (task.dueDate === todayStr) {
        today.push(task);
      } else if (task.dueDate === tomorrowStr) {
        tomorrowTasks.push(task);
      } else {
        upcoming.push(task);
      }
    });

    const sections = [
      { id: 'rolled_over', title: 'Rolled Over', code: '01', tasks: rolledOver, isAlert: true },
      { id: 'today', title: "Today's Agenda", code: '02', tasks: today },
      { id: 'tomorrow', title: 'Tomorrow', code: '03', tasks: tomorrowTasks },
      { id: 'upcoming', title: 'Upcoming & Later', code: '04', tasks: upcoming },
    ];

    if (activeView === 'completed' || filterOptions.status === 'completed') {
      sections.push({ id: 'completed', title: 'Completed Archive', code: '05', tasks: completed, isAlert: false });
    }

    return sections.filter((section) => section.tasks.length > 0);
  }, [sortedTasks, todayStr, tomorrowStr, activeView, filterOptions.status]);

  const viewTitles: Record<ActiveView, { title: string; subtitle: string; code: string }> = {
    dashboard: { title: 'All Tasks', subtitle: 'Overview of all your tasks', code: '01' },
    today: { title: "Today's Focus", subtitle: `Tasks scheduled for today`, code: '01' },
    upcoming: { title: 'Upcoming Schedule', subtitle: 'Tasks scheduled for tomorrow and beyond', code: '02' },
    overdue: { title: 'Rolled Over & Overdue', subtitle: 'Tasks carrying over from past dates', code: '01' },
    completed: { title: 'Completed Archive', subtitle: 'Successfully finished tasks', code: '05' },
    calendar: { title: 'Calendar', subtitle: 'Monthly view', code: '03' },
    planner: { title: 'Day Planner & Time-Blocking', subtitle: 'Hourly schedule & time blocks', code: '04' },
    habits: { title: 'Habits & Daily Streaks', subtitle: 'Recurring rituals & streak tracking', code: '05' },
    categories: { title: 'Categories', subtitle: 'Manage organization', code: '06' },
    notes: { title: 'Notes & Scratchpad', subtitle: 'Instant thoughts, dictations & text clippings', code: '07' },
    vault: { title: 'Document Vault', subtitle: 'Secure documents and IDs', code: '08' },
    profile: { title: 'Profile & Settings', subtitle: 'Account preferences and export', code: '09' },
  };

  const currentViewInfo = viewTitles[activeView] || { title: 'Tasks', subtitle: '', code: '01' };

  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c]));
  }, [categories]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-150">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold text-[#00A86B] dark:text-emerald-400 uppercase tracking-widest mb-1">
            {currentViewInfo.code} / {activeView.toUpperCase()}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {currentViewInfo.title}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {currentViewInfo.subtitle}
          </p>
        </div>

        {/* Minimalist Filter Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filterOptions.priority}
            onChange={(e) => onUpdateFilter({ priority: e.target.value as any })}
            className="text-xs font-semibold py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">PRIORITY: ALL</option>
            <option value="high">HIGH</option>
            <option value="medium">MEDIUM</option>
            <option value="low">LOW</option>
          </select>

          <select
            value={filterOptions.sortBy}
            onChange={(e) => onUpdateFilter({ sortBy: e.target.value as any })}
            className="text-xs font-semibold py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-emerald-500"
          >
            <option value="dueDate">SORT: DUE DATE</option>
            <option value="priority">SORT: PRIORITY</option>
            <option value="title">SORT: TITLE</option>
          </select>

          <button
            onClick={() =>
              onUpdateFilter({
                sortOrder: filterOptions.sortOrder === 'asc' ? 'desc' : 'asc',
              })
            }
            className="p-1.5 rounded-lg bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
            title="Toggle Sort Order"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Task List Container */}
      {sortedTasks.length === 0 ? (
        <div className="text-center py-16 px-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">
            No tasks found
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {filterOptions.search
              ? `No tasks match search "${filterOptions.search}"`
              : 'All clear in this view.'}
          </p>
          <button
            onClick={onOpenQuickAdd}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-black dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold uppercase transition-all"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Create Task</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSections.map((section) => (
            <div
              key={section.id}
              className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
            >
              {/* Group Header */}
              <div className="py-2.5 px-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#00A86B] dark:text-emerald-400">
                    {section.code}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    {section.title}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold">
                  {section.tasks.length} {section.tasks.length === 1 ? 'ITEM' : 'ITEMS'}
                </span>
              </div>

              {/* Tasks */}
              <div>
                {section.tasks.map((task) => (
                  <TactileTaskRow
                    key={task.id}
                    task={task}
                    category={categoryMap.get(task.categoryId)}
                    onToggleComplete={onToggleComplete}
                    onEditTask={onEditTask}
                    onDeleteTask={onDeleteTask}
                    onDuplicateTask={onDuplicateTask}
                    onToggleSubtask={onToggleSubtask}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

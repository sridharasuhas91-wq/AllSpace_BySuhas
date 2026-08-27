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
import { TaskCard } from './TaskCard';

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
      // Completed always last unless in completed view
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

    return [
      { id: 'rolled_over', title: 'Rolled Over Tasks', tasks: rolledOver, color: 'text-red-600 dark:text-red-400', isAlert: true },
      { id: 'today', title: "Today's Tasks", tasks: today, color: 'text-[#3D75DE] dark:text-blue-400' },
      { id: 'tomorrow', title: 'Tomorrow', tasks: tomorrowTasks, color: 'text-indigo-600 dark:text-indigo-400' },
      { id: 'upcoming', title: 'Upcoming & Later', tasks: upcoming, color: 'text-slate-700 dark:text-slate-300' },
      { id: 'completed', title: 'Completed Tasks', tasks: completed, color: 'text-emerald-600 dark:text-emerald-400' },
    ].filter((section) => section.tasks.length > 0);
  }, [sortedTasks, todayStr, tomorrowStr]);

  const viewTitles: Record<ActiveView, { title: string; subtitle: string }> = {
    dashboard: { title: 'All Tasks', subtitle: 'Overview of all your work & personal tasks' },
    today: { title: "Today's Focus", subtitle: `Tasks scheduled for ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'long' })}` },
    upcoming: { title: 'Upcoming Schedule', subtitle: 'Tasks scheduled for tomorrow and beyond' },
    overdue: { title: 'Rolled Over & Overdue', subtitle: 'Tasks carrying over from past dates until completed' },
    completed: { title: 'Completed Archive', subtitle: 'Successfully finished tasks' },
    calendar: { title: 'Calendar', subtitle: 'Monthly view' },
    categories: { title: 'Categories', subtitle: 'Manage organization' },
    vault: { title: 'Document Vault', subtitle: 'Secure ID and document manager' },
    profile: { title: 'Profile & Settings', subtitle: 'Personal preferences and multi-profile switcher' },
  };

  const currentViewInfo = viewTitles[activeView] || { title: 'Tasks', subtitle: '' };

  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c]));
  }, [categories]);

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* Top Header & Filter Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>{currentViewInfo.title}</span>
            <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400">
              {sortedTasks.length}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {currentViewInfo.subtitle}
          </p>
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Status Filter Dropdown */}
          <select
            value={filterOptions.status}
            onChange={(e) => onUpdateFilter({ status: e.target.value as any })}
            className="text-xs font-semibold py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#3D75DE]"
          >
            <option value="all">Status: All</option>
            <option value="pending">Pending Only</option>
            <option value="rolled_over">Rolled Over Only (Red tag)</option>
            <option value="completed">Completed Only</option>
          </select>

          {/* Priority Filter Dropdown */}
          <select
            value={filterOptions.priority}
            onChange={(e) => onUpdateFilter({ priority: e.target.value as any })}
            className="text-xs font-semibold py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#3D75DE]"
          >
            <option value="all">Priority: All</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-1">
            <select
              value={filterOptions.sortBy}
              onChange={(e) => onUpdateFilter({ sortBy: e.target.value as any })}
              className="text-xs font-semibold py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#3D75DE]"
            >
              <option value="dueDate">Sort by Due Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="title">Sort by Title</option>
              <option value="createdAt">Sort by Date Created</option>
            </select>

            <button
              onClick={() =>
                onUpdateFilter({
                  sortOrder: filterOptions.sortOrder === 'asc' ? 'desc' : 'asc',
                })
              }
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
              title={`Toggle Sort Order (${filterOptions.sortOrder.toUpperCase()})`}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Badges */}
      {(filterOptions.status !== 'all' ||
        filterOptions.priority !== 'all' ||
        filterOptions.categoryId !== 'all' ||
        filterOptions.search) && (
        <div className="flex items-center gap-2 flex-wrap text-xs px-1">
          <span className="text-slate-400 font-medium">Active filters:</span>
          {filterOptions.status !== 'all' && (
            <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-[#3D75DE] dark:text-blue-300 font-semibold flex items-center gap-1">
              Status: {filterOptions.status}
              <button
                onClick={() => onUpdateFilter({ status: 'all' })}
                className="hover:text-red-500 font-bold ml-1"
              >
                &times;
              </button>
            </span>
          )}
          {filterOptions.priority !== 'all' && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-semibold flex items-center gap-1">
              Priority: {filterOptions.priority}
              <button
                onClick={() => onUpdateFilter({ priority: 'all' })}
                className="hover:text-red-500 font-bold ml-1"
              >
                &times;
              </button>
            </span>
          )}
          {filterOptions.categoryId !== 'all' && (
            <span className="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300 font-semibold flex items-center gap-1">
              Category: {categoryMap.get(filterOptions.categoryId)?.name || 'Filtered'}
              <button
                onClick={() => onUpdateFilter({ categoryId: 'all' })}
                className="hover:text-red-500 font-bold ml-1"
              >
                &times;
              </button>
            </span>
          )}
          {filterOptions.search && (
            <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1">
              Search: "{filterOptions.search}"
              <button
                onClick={() => onUpdateFilter({ search: '' })}
                className="hover:text-red-500 font-bold ml-1"
              >
                &times;
              </button>
            </span>
          )}
          <button
            onClick={() =>
              onUpdateFilter({
                status: 'all',
                priority: 'all',
                categoryId: 'all',
                search: '',
              })
            }
            className="text-xs text-[#3D75DE] hover:underline font-semibold ml-2"
          >
            Reset all filters
          </button>
        </div>
      )}

      {/* Task List / Grouped Sections */}
      {sortedTasks.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            No tasks found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {filterOptions.search || filterOptions.status !== 'all' || filterOptions.priority !== 'all'
              ? 'Try changing or resetting your active filters to see tasks.'
              : 'You are all caught up! Create a new task to get productive.'}
          </p>
          <button
            onClick={onOpenQuickAdd}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Add First Task
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSections.map((section) => (
            <div key={section.id} className="space-y-2.5">
              <div className="flex items-center gap-2 px-1">
                {section.isAlert && <RotateCcw className="w-4 h-4 text-red-500 animate-spin-reverse" />}
                <h3 className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${section.color}`}>
                  {section.title} ({section.tasks.length})
                </h3>
              </div>

              <div className="space-y-2.5">
                {section.tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    category={categoryMap.get(task.categoryId)}
                    onToggleComplete={onToggleComplete}
                    onToggleSubtask={onToggleSubtask}
                    onEditTask={onEditTask}
                    onDeleteTask={onDeleteTask}
                    onDuplicateTask={onDuplicateTask}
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

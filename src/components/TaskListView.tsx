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
  AlertTriangle,
  Clock,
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
        if (task.dueDate >= todayStr || task.status === 'completed') return false;
      } else if (activeView === 'rolled_over') {
        if (!task.isRolledOver && task.rolloverCount === 0) return false;
        if (task.status === 'completed') return false;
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
      const { sortBy, sortOrder } = filterOptions;
      let cmp = 0;

      if (sortBy === 'dueDate') {
        cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp === 0 && a.dueTime && b.dueTime) {
          cmp = a.dueTime.localeCompare(b.dueTime);
        }
      } else if (sortBy === 'priority') {
        const pOrder: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
        cmp = (pOrder[b.priority] || 0) - (pOrder[a.priority] || 0);
      } else if (sortBy === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortBy === 'createdAt') {
        cmp = a.createdAt.localeCompare(b.createdAt);
      }

      return sortOrder === 'desc' ? -cmp : cmp;
    });
  }, [filteredTasks, filterOptions]);

  // 3. Group tasks into sections
  const groupedSections = useMemo(() => {
    if (activeView === 'completed') {
      return [{ id: 'completed', title: 'Completed Archive', tasks: sortedTasks, isAlert: false }];
    }
    if (activeView === 'overdue') {
      return [{ id: 'overdue', title: 'Overdue Items', tasks: sortedTasks, isAlert: true }];
    }
    if (activeView === 'rolled_over') {
      return [{ id: 'rolled_over', title: 'Rolled Over Tasks', tasks: sortedTasks, isAlert: true }];
    }
    if (activeView === 'today') {
      return [{ id: 'today', title: "Today's Agenda", tasks: sortedTasks, isAlert: false }];
    }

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
      { id: 'rolled_over', title: 'Rolled Over', tasks: rolledOver, isAlert: true },
      { id: 'today', title: "Today's Agenda", tasks: today, isAlert: false },
      { id: 'tomorrow', title: 'Tomorrow', tasks: tomorrowTasks, isAlert: false },
      { id: 'upcoming', title: 'Upcoming & Later', tasks: upcoming, isAlert: false },
    ];

    return sections.filter((section) => section.tasks.length > 0);
  }, [sortedTasks, todayStr, tomorrowStr, activeView]);

  const viewTitles: Record<string, { title: string; subtitle: string; icon: any; color: string }> = {
    today: {
      title: 'Today',
      subtitle: 'Tasks scheduled for today',
      icon: Clock,
      color: 'text-[#3D75DE]',
    },
    upcoming: {
      title: 'Upcoming',
      subtitle: 'Tasks scheduled for tomorrow and future dates',
      icon: Calendar,
      color: 'text-indigo-500',
    },
    overdue: {
      title: 'Overdue Tasks',
      subtitle: 'Pending tasks that have passed their due date',
      icon: AlertTriangle,
      color: 'text-red-500',
    },
    rolled_over: {
      title: 'Rolled Over Tasks',
      subtitle: 'Tasks carried over from past days with rollover tracking',
      icon: RotateCcw,
      color: 'text-amber-500',
    },
    completed: {
      title: 'Completed Archive',
      subtitle: 'All completed tasks stored with completion timestamps',
      icon: CheckCircle2,
      color: 'text-emerald-500',
    },
  };

  const currentViewInfo = viewTitles[activeView] || {
    title: 'Tasks',
    subtitle: 'Manage and prioritize your tasks',
    icon: Clock,
    color: 'text-[#3D75DE]',
  };

  const HeaderIcon = currentViewInfo.icon;

  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c]));
  }, [categories]);

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* View Header */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center font-bold ${currentViewInfo.color}`}>
            <HeaderIcon className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{currentViewInfo.title}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {filteredTasks.length}
              </span>
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {currentViewInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <select
            value={filterOptions.priority}
            onChange={(e) => onUpdateFilter({ priority: e.target.value as any })}
            className="text-xs font-bold py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#3D75DE] cursor-pointer"
          >
            <option value="all">Priority: All</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            value={filterOptions.sortBy}
            onChange={(e) => onUpdateFilter({ sortBy: e.target.value as any })}
            className="text-xs font-bold py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#3D75DE] cursor-pointer"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title</option>
            <option value="createdAt">Sort: Created</option>
          </select>

          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[#3D75DE] hover:bg-blue-600 text-white font-bold text-xs shadow-xs cursor-pointer active:scale-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Task List / Grouped Sections */}
      {groupedSections.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No tasks found
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeView === 'completed'
                ? 'Completed tasks will appear here.'
                : activeView === 'overdue' || activeView === 'rolled_over'
                ? 'Great job! You have no overdue or rolled over tasks.'
                : 'Enjoy your free time or add a new task to stay organized.'}
            </p>
          </div>

          {activeView !== 'completed' && (
            <button
              type="button"
              onClick={onOpenQuickAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#3D75DE] text-white text-xs font-bold shadow-xs hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Task</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {groupedSections.map((section) => (
            <div
              key={section.id}
              className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2.5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {section.title}
                  </h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                    {section.tasks.length}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                {section.tasks.map((task) => (
                  <TactileTaskRow
                    key={task.id}
                    task={task}
                    categories={categories}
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

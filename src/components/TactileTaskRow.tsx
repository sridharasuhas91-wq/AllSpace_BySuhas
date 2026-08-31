import React, { useState } from 'react';
import {
  Check,
  RotateCcw,
  Trash2,
  Edit3,
  Calendar,
  Clock,
  Flame,
  MoreHorizontal,
  Copy,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Category, Priority, Task } from '../types';

interface TactileTaskRowProps {
  task: Task;
  category?: Category;
  onToggleComplete: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask?: (taskId: string) => void;
  onDuplicateTask?: (task: Task) => void;
  onToggleSubtask?: (task: Task, subtaskId: string) => void;
}

export const TactileTaskRow: React.FC<TactileTaskRowProps> = ({
  task,
  category,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onToggleSubtask,
}) => {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isCompleted = task.status === 'completed';
  const categoryName = category?.name || 'GENERAL';

  // Format time or status tag on the right (e.g., "09:00", "13:30", "DONE", "19:00")
  const timeOrStatusTag = React.useMemo(() => {
    if (isCompleted) {
      return 'DONE';
    }
    if (task.dueTime) {
      return task.dueTime;
    }
    if (task.isRolledOver) {
      return 'ROLLED';
    }
    const todayStr = new Date().toISOString().split('T')[0];
    if (task.dueDate === todayStr) {
      return 'TODAY';
    }
    return task.dueDate ? task.dueDate.slice(5) : '--:--';
  }, [isCompleted, task.dueTime, task.isRolledOver, task.dueDate]);

  const priorityLabel = task.priority ? `PRIORITY ${task.priority.toUpperCase()}` : 'PRIORITY MED';

  return (
    <div
      id={`task-row-${task.id}`}
      className={`group relative border-b border-slate-100 dark:border-slate-800/80 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
        isCompleted ? 'opacity-60 bg-slate-50/40 dark:bg-slate-900/30' : ''
      }`}
    >
      <div className="py-3.5 px-3 sm:px-4 flex items-center justify-between gap-3">
        {/* Left: Custom Square Checkbox + Title + Subtitle */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {/* Custom Square Checkbox matching screenshot */}
          <button
            type="button"
            id={`btn-complete-row-${task.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(task);
            }}
            className={`w-4 h-4 rounded-[3px] border flex items-center justify-center shrink-0 transition-all ${
              isCompleted
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-slate-300 dark:border-slate-600 group-hover:border-emerald-500 hover:border-emerald-600 bg-white dark:bg-slate-900'
            }`}
            title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
          >
            {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
            {!isCompleted && (
              <span className="w-1.5 h-1.5 rounded-[1px] bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </button>

          {/* Title & Metadata */}
          <div
            className="min-w-0 flex-1 cursor-pointer select-none"
            onClick={() => onEditTask(task)}
          >
            <div className="flex items-center gap-2">
              <h4
                className={`text-sm font-semibold tracking-tight truncate ${
                  isCompleted
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : 'text-slate-900 dark:text-white'
                }`}
              >
                {task.title}
              </h4>

              {task.isRolledOver && !isCompleted && (
                <span className="px-1.5 py-0.2 text-[9px] font-mono font-bold uppercase rounded bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 shrink-0">
                  Rolled
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-0.5 text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              <span>{categoryName}</span>
              <span>·</span>
              <span>{priorityLabel}</span>
              {task.subtasks?.length > 0 && (
                <>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSubtasks((prev) => !prev);
                    }}
                    className="hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} SUBTASKS
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Time / Status Tag in Monospace + Hover Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Hover Actions */}
          <div className="hidden group-hover:flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEditTask(task)}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
              title="Edit Task"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            {onDuplicateTask && (
              <button
                type="button"
                onClick={() => onDuplicateTask(task)}
                className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                title="Duplicate Task"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            )}
            {onDeleteTask && (
              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                title="Delete Task"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Time or Status Pill matching screenshot */}
          <span
            className={`font-mono text-xs tabular-nums font-semibold px-2 py-0.5 rounded ${
              isCompleted
                ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                : task.isRolledOver
                ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {timeOrStatusTag}
          </span>
        </div>
      </div>

      {/* Expandable Subtasks Checklist if any */}
      {showSubtasks && task.subtasks?.length > 0 && (
        <div className="pb-3 px-10 space-y-1.5 animate-in fade-in duration-100">
          {task.subtasks.map((st) => (
            <div
              key={st.id}
              onClick={() => onToggleSubtask?.(task, st.id)}
              className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none py-0.5 hover:text-slate-900 dark:hover:text-white"
            >
              <div
                className={`w-3.5 h-3.5 rounded-[2px] border flex items-center justify-center ${
                  st.completed
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-slate-300 dark:border-slate-600'
                }`}
              >
                {st.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
              <span className={st.completed ? 'line-through text-slate-400' : ''}>
                {st.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

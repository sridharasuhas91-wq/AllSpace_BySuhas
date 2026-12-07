import React, { useState } from 'react';
import {
  Check,
  Trash2,
  Edit3,
  Copy,
} from 'lucide-react';
import { Category, Task } from '../types';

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

  const isCompleted = task.status === 'completed';
  const categoryName = category?.name || 'General';

  const timeOrStatusTag = React.useMemo(() => {
    if (isCompleted) return 'DONE';
    if (task.dueTime) return task.dueTime;
    if (task.isRolledOver) return 'ROLLED';
    const todayStr = new Date().toISOString().split('T')[0];
    if (task.dueDate === todayStr) return 'TODAY';
    return task.dueDate ? task.dueDate.slice(5) : '--:--';
  }, [isCompleted, task.dueTime, task.isRolledOver, task.dueDate]);

  const priorityLabel = task.priority ? `${task.priority.toUpperCase()}` : 'MEDIUM';

  return (
    <div
      id={`task-row-${task.id}`}
      className={`group relative transition-colors hover:bg-[#FAF8FF] dark:hover:bg-slate-800/40 ${
        isCompleted ? 'opacity-60 bg-[#FAF9FE] dark:bg-slate-900/30' : ''
      }`}
    >
      <div className="py-3.5 px-4 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: Checkbox + Title + Quiet Inline Metadata */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            id={`btn-complete-row-${task.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(task);
            }}
            className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              isCompleted
                ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white'
                : 'border-[#CFC9E8] dark:border-slate-600 group-hover:border-[#6D4AFF] bg-white dark:bg-slate-900'
            }`}
            title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
          >
            {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
          </button>

          <div
            className="min-w-0 flex-1 cursor-pointer select-none"
            onClick={() => onEditTask(task)}
          >
            <div className="flex items-center gap-2">
              <h4
                className={`text-sm font-bold tracking-tight truncate ${
                  isCompleted
                    ? 'line-through text-[#8D90A6] dark:text-slate-500'
                    : 'text-[#18183A] dark:text-white'
                }`}
              >
                {task.title}
              </h4>

              {task.isRolledOver && !isCompleted && (
                <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded-md bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 shrink-0">
                  Rolled
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#6E7187] dark:text-slate-400 font-medium">
              <span>{categoryName}</span>
              <span>·</span>
              <span className="text-[10px] font-bold tracking-wide">{priorityLabel}</span>
              {task.subtasks?.length > 0 && (
                <>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSubtasks((prev) => !prev);
                    }}
                    className="hover:text-[#6D4AFF] dark:hover:text-[#A995FF] font-semibold tabular-nums cursor-pointer"
                  >
                    {task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length} steps
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Time / Status + Hover Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden group-hover:flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEditTask(task)}
              className="p-1.5 rounded-lg text-[#8D90A6] hover:text-[#6D4AFF] hover:bg-[#EFEAFF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Edit Task"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            {onDuplicateTask && (
              <button
                type="button"
                onClick={() => onDuplicateTask(task)}
                className="p-1.5 rounded-lg text-[#8D90A6] hover:text-[#6D4AFF] hover:bg-[#EFEAFF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Duplicate Task"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            )}
            {onDeleteTask && (
              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                className="p-1.5 rounded-lg text-[#8D90A6] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                title="Delete Task"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <span
            className={`text-xs tabular-nums font-bold px-2.5 py-1 rounded-xl ${
              isCompleted
                ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                : task.isRolledOver
                ? 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40'
                : 'text-[#6D4AFF] dark:text-[#A995FF] bg-[#EFEAFF]/80 dark:bg-[#6D4AFF]/15'
            }`}
          >
            {timeOrStatusTag}
          </span>
        </div>
      </div>

      {/* Expandable Subtasks Checklist */}
      {showSubtasks && task.subtasks?.length > 0 && (
        <div className="pb-3 px-12 space-y-1.5 animate-in fade-in duration-100">
          {task.subtasks.map((st) => (
            <div
              key={st.id}
              onClick={() => onToggleSubtask?.(task, st.id)}
              className="flex items-center gap-2 text-xs text-[#6E7187] dark:text-slate-400 cursor-pointer select-none py-0.5 hover:text-[#18183A] dark:hover:text-white"
            >
              <div
                className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                  st.completed
                    ? 'bg-[#6D4AFF] border-[#6D4AFF] text-white'
                    : 'border-[#CFC9E8] dark:border-slate-600'
                }`}
              >
                {st.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              </div>
              <span className={st.completed ? 'line-through text-[#8D90A6]' : ''}>
                {st.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

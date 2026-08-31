import React, { useState } from 'react';
import {
  CheckCircle2,
  Calendar,
  Clock,
  RotateCcw,
  Repeat,
  Bell,
  CheckSquare,
  Square,
  MoreVertical,
  Trash2,
  Copy,
  Edit3,
  Flame,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Category, Priority, SubTask, Task } from '../types';
import { getRolloverDisplayInfo } from '../utils/rollover';

interface TaskCardProps {
  task: Task;
  category?: Category;
  compact?: boolean;
  onToggleComplete: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  category,
  compact = false,
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
}) => {
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const rolloverInfo = getRolloverDisplayInfo(task);
  const isCompleted = task.status === 'completed';

  const completedSubtasksCount = task.subtasks.filter((st) => st.completed).length;
  const totalSubtasksCount = task.subtasks.length;

  const todayStr = new Date().toISOString().split('T')[0];
  const isToday = task.dueDate === todayStr;
  const isOverdue = !isCompleted && task.dueDate < todayStr;

  const getPriorityBadge = (p: Priority) => {
    switch (p) {
      case 'high':
        return (
          <span className={`inline-flex items-center gap-1 rounded-md font-bold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-800 ${compact ? 'px-1.5 py-0.2 text-[9px]' : 'px-1.5 py-0.5 text-[10px]'}`}>
            <Flame className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} text-red-500`} />
            High
          </span>
        );
      case 'medium':
        return (
          <span className={`inline-flex items-center gap-1 rounded-md font-bold bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800 ${compact ? 'px-1.5 py-0.2 text-[9px]' : 'px-1.5 py-0.5 text-[10px]'}`}>
            Med
          </span>
        );
      case 'low':
        return (
          <span className={`inline-flex items-center gap-1 rounded-md font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700 ${compact ? 'px-1.5 py-0.2 text-[9px]' : 'px-1.5 py-0.5 text-[10px]'}`}>
            Low
          </span>
        );
    }
  };

  return (
    <div
      id={`task-card-${task.id}`}
      className={`group relative rounded-2xl border transition-all duration-200 bg-white dark:bg-slate-900 ${
        isCompleted
          ? 'border-slate-200/70 dark:border-slate-800/70 opacity-75 bg-slate-50/50 dark:bg-slate-900/40'
          : task.isRolledOver
          ? 'border-red-200 dark:border-red-900/60 shadow-2xs hover:shadow-sm hover:border-red-400'
          : 'border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-sm hover:border-[#3D75DE]/60'
      }`}
    >
      <div className={compact ? 'p-2.5 sm:p-3' : 'p-3.5 sm:p-4'}>
        <div className="flex items-start justify-between gap-2.5">
          {/* Complete Checkbox */}
          <div className="pt-0.5">
            <button
              id={`btn-complete-task-${task.id}`}
              onClick={() => onToggleComplete(task)}
              className={`rounded-lg border flex items-center justify-center transition-all ${
                compact ? 'w-4 h-4' : 'w-5 h-5'
              } ${
                isCompleted
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                  : 'border-slate-300 dark:border-slate-600 hover:border-[#3D75DE] hover:bg-[#3D75DE]/5 dark:hover:border-blue-400'
              }`}
              title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
            >
              {isCompleted && <CheckCircle2 className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} stroke-[3]`} />}
            </button>
          </div>

          {/* Main Task Content */}
          <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onEditTask(task)}>
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Rolled over red indicator */}
              {rolloverInfo && !isCompleted && (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-md font-extrabold uppercase bg-red-500 text-white shadow-xs ${
                    compact ? 'px-1.5 py-0.2 text-[8px]' : 'px-2 py-0.5 text-[10px]'
                  }`}
                  title={rolloverInfo.details}
                >
                  <RotateCcw className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} stroke-[2.5]`} />
                  Rolled Over
                </span>
              )}

              {/* Title */}
              <h3
                className={`font-semibold leading-snug break-words ${
                  compact ? 'text-xs text-slate-900 dark:text-slate-100' : 'text-sm sm:text-base text-slate-900 dark:text-slate-100'
                } ${isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}
              >
                {task.title}
              </h3>
            </div>

            {/* Description */}
            {task.description && !compact && (
              <p
                className={`text-xs mt-1 line-clamp-2 ${
                  isCompleted
                    ? 'text-slate-400 dark:text-slate-600'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {task.description}
              </p>
            )}

            {/* Meta Tags Row */}
            <div className={`flex items-center gap-1.5 flex-wrap ${compact ? 'mt-1.5 text-[10px]' : 'mt-2.5 text-xs'}`}>
              {/* Due Date & Time */}
              <span
                className={`inline-flex items-center gap-1 rounded-md font-medium ${
                  compact ? 'px-1.5 py-0.2 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                } ${
                  isOverdue
                    ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 font-bold border border-red-200 dark:border-red-800'
                    : isToday
                    ? 'bg-blue-50 text-[#3D75DE] dark:bg-blue-950/60 dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <Calendar className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
                {isToday ? 'Today' : task.dueDate}
                {task.dueTime && (
                  <span className="flex items-center gap-0.5 ml-1 border-l pl-1 border-slate-300 dark:border-slate-700">
                    <Clock className={compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} />
                    {task.dueTime}
                  </span>
                )}
              </span>

              {/* Priority */}
              {getPriorityBadge(task.priority)}

              {/* Category */}
              {category && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md font-medium border ${
                    compact ? 'px-1.5 py-0.2 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                  }`}
                  style={{
                    backgroundColor: `${category.color}15`,
                    borderColor: `${category.color}40`,
                    color: category.color,
                  }}
                >
                  <span
                    className={compact ? 'w-1.5 h-1.5 rounded-full' : 'w-2 h-2 rounded-full'}
                    style={{ backgroundColor: category.color }}
                  />
                  {category.name}
                </span>
              )}

              {/* Recurring schedule badge */}
              {task.recurring && task.recurring.type !== 'none' && (
                <span className={`inline-flex items-center gap-1 rounded-md font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 ${
                  compact ? 'px-1.5 py-0.2 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                }`}>
                  <Repeat className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
                  {task.recurring.type === 'hourly_window'
                    ? `Every ${task.recurring.intervalHours || 1}h`
                    : task.recurring.type === 'weekdays'
                    ? 'Weekdays'
                    : task.recurring.type === 'daily'
                    ? 'Daily'
                    : task.recurring.type === 'weekly'
                    ? 'Weekly'
                    : 'Monthly'}
                </span>
              )}

              {/* Multiple Reminders Badge */}
              {task.reminders && task.reminders.length > 0 && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md font-medium bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400 border border-sky-200 dark:border-sky-800 ${
                    compact ? 'px-1.5 py-0.2 text-[10px]' : 'px-2 py-0.5 text-[11px]'
                  }`}
                  title={task.reminders.map((r) => r.time).join(', ')}
                >
                  <Bell className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
                  {task.reminders.length}
                </span>
              )}
            </div>

            {/* Subtasks Summary Bar / Toggle */}
            {totalSubtasksCount > 0 && (
              <div className={`border-t border-slate-100 dark:border-slate-800 ${compact ? 'mt-2 pt-1.5' : 'mt-3 pt-2.5'}`}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSubtasks(!showSubtasks);
                  }}
                  className={`flex items-center justify-between w-full text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 ${
                    compact ? 'text-[11px]' : 'text-xs'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <CheckSquare className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-[#3D75DE]`} />
                    <span className="font-semibold">
                      Subtasks ({completedSubtasksCount}/{totalSubtasksCount})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`${compact ? 'w-12 h-1' : 'w-16 h-1.5'} bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden`}>
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{
                          width: `${(completedSubtasksCount / totalSubtasksCount) * 100}%`,
                        }}
                      />
                    </div>
                    {showSubtasks ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </div>
                </button>

                {/* Expanded Subtask List */}
                {showSubtasks && (
                  <div className="mt-1.5 space-y-1 pl-1.5 animate-in fade-in duration-100">
                    {task.subtasks.map((st) => (
                      <div
                        key={st.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSubtask(task, st.id);
                        }}
                        className={`flex items-center gap-1.5 py-0.5 px-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer ${
                          compact ? 'text-[11px]' : 'text-xs'
                        }`}
                      >
                        {st.completed ? (
                          <CheckSquare className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <Square className="w-3 h-3 text-slate-400" />
                        )}
                        <span
                          className={`${
                            st.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {st.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions Dropdown Menu */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(!menuOpen);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <MoreVertical className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                  }}
                />
                <div className="absolute right-0 mt-1 w-36 rounded-xl bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onEditTask(task);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onDuplicateTask(task);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicate
                  </button>
                  <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onDeleteTask(task.id);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

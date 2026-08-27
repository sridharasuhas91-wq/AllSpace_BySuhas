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
  onToggleComplete: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  category,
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
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-800">
            <Flame className="w-3 h-3 text-red-500" />
            High
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Medium
          </span>
        );
      case 'low':
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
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
          ? 'border-red-200 dark:border-red-900/60 shadow-xs hover:shadow-md hover:border-red-400'
          : 'border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-[#3D75DE]/60'
      }`}
    >
      <div className="p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-3">
          {/* Complete Checkbox */}
          <div className="pt-0.5">
            <button
              id={`btn-complete-task-${task.id}`}
              onClick={() => onToggleComplete(task)}
              className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                isCompleted
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                  : 'border-slate-300 dark:border-slate-600 hover:border-[#3D75DE] hover:bg-[#3D75DE]/5 dark:hover:border-blue-400'
              }`}
              title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
            >
              {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
            </button>
          </div>

          {/* Main Task Content */}
          <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onEditTask(task)}>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Rolled over red indicator */}
              {rolloverInfo && !isCompleted && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-red-500 text-white shadow-xs shadow-red-500/20"
                  title={rolloverInfo.details}
                >
                  <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                  Rolled Over
                </span>
              )}

              {/* Title */}
              <h3
                className={`text-sm sm:text-base font-semibold leading-snug break-words ${
                  isCompleted
                    ? 'line-through text-slate-400 dark:text-slate-500'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {task.title}
              </h3>
            </div>

            {/* Description */}
            {task.description && (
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
            <div className="mt-2.5 flex items-center gap-2 flex-wrap text-xs">
              {/* Due Date & Time */}
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                  isOverdue
                    ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 font-bold border border-red-200 dark:border-red-800'
                    : isToday
                    ? 'bg-blue-50 text-[#3D75DE] dark:bg-blue-950/60 dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <Calendar className="w-3 h-3" />
                {isToday ? 'Today' : task.dueDate}
                {task.dueTime && (
                  <span className="flex items-center gap-0.5 ml-1 border-l pl-1 border-slate-300 dark:border-slate-700">
                    <Clock className="w-2.5 h-2.5" />
                    {task.dueTime}
                  </span>
                )}
              </span>

              {/* Priority */}
              {getPriorityBadge(task.priority)}

              {/* Category */}
              {category && (
                <span
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border"
                  style={{
                    backgroundColor: `${category.color}15`,
                    borderColor: `${category.color}40`,
                    color: category.color,
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  {category.name}
                </span>
              )}

              {/* Recurring schedule badge */}
              {task.recurring && task.recurring.type !== 'none' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  <Repeat className="w-3 h-3" />
                  {task.recurring.type === 'hourly_window'
                    ? `Every ${task.recurring.intervalHours || 1}h (${task.recurring.windowStart}-${task.recurring.windowEnd})`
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
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400 border border-sky-200 dark:border-sky-800"
                  title={task.reminders.map((r) => r.time).join(', ')}
                >
                  <Bell className="w-3 h-3" />
                  {task.reminders.length} {task.reminders.length === 1 ? 'Reminder' : 'Reminders'} (
                  {task.reminders.map((r) => r.time).join(', ')})
                </span>
              )}

              {/* Rolled Over Details Badge */}
              {rolloverInfo && (
                <span className="text-[10px] text-red-600 dark:text-red-400 font-medium">
                  {rolloverInfo.details}
                </span>
              )}
            </div>

            {/* Subtasks Summary Bar / Toggle */}
            {totalSubtasksCount > 0 && (
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSubtasks(!showSubtasks);
                  }}
                  className="flex items-center justify-between w-full text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  <div className="flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-[#3D75DE]" />
                    <span className="font-semibold">
                      Subtasks ({completedSubtasksCount}/{totalSubtasksCount})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{
                          width: `${(completedSubtasksCount / totalSubtasksCount) * 100}%`,
                        }}
                      />
                    </div>
                    {showSubtasks ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </div>
                </button>

                {/* Expanded Subtask List */}
                {showSubtasks && (
                  <div className="mt-2 space-y-1 pl-2 animate-in fade-in duration-100">
                    {task.subtasks.map((st) => (
                      <div
                        key={st.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSubtask(task, st.id);
                        }}
                        className="flex items-center gap-2 py-1 px-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs cursor-pointer"
                      >
                        {st.completed ? (
                          <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400" />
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
              <MoreVertical className="w-4 h-4" />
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

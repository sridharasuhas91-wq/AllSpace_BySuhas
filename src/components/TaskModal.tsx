import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  Flag,
  Tag,
  Repeat,
  Bell,
  CheckSquare,
  Plus,
  Trash2,
  Sparkles,
  RotateCcw,
  AlignLeft,
} from 'lucide-react';
import { Category, Priority, RecurringConfig, SubTask, Task, TaskReminder } from '../types';
import { formatDateToYYYYMMDD, parseNaturalTaskInput } from '../utils/naturalInput';
import { getRolloverDisplayInfo } from '../utils/rollover';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: Task | null;
  draftTask?: Partial<Task> | null;
  categories: Category[];
  userId: string;
  onSaveTask: (taskData: Omit<Task, 'id' | 'createdAt'>, taskId?: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  taskToEdit,
  draftTask,
  categories,
  userId,
  onSaveTask,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(formatDateToYYYYMMDD(new Date()));
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState('');
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [reminders, setReminders] = useState<TaskReminder[]>([]);
  const [newReminderTime, setNewReminderTime] = useState('09:00');
  
  // Recurring state
  const [recurringType, setRecurringType] = useState<string>('none');
  const [intervalHours, setIntervalHours] = useState<number>(1);
  const [windowStart, setWindowStart] = useState<string>('09:00');
  const [windowEnd, setWindowEnd] = useState<string>('18:00');

  useEffect(() => {
    if (!isOpen) return;

    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || '');
      setDueDate(taskToEdit.dueDate);
      setDueTime(taskToEdit.dueTime || '');
      setPriority(taskToEdit.priority);
      setCategoryId(taskToEdit.categoryId || categories[0]?.id || 'cat-work');
      setSubtasks(taskToEdit.subtasks || []);
      setReminders(taskToEdit.reminders || []);

      if (taskToEdit.recurring) {
        setRecurringType(taskToEdit.recurring.type);
        setIntervalHours(taskToEdit.recurring.intervalHours || 1);
        setWindowStart(taskToEdit.recurring.windowStart || '09:00');
        setWindowEnd(taskToEdit.recurring.windowEnd || '18:00');
      } else {
        setRecurringType('none');
      }
    } else if (draftTask) {
      setTitle(draftTask.title || '');
      setDescription(draftTask.description || '');
      setDueDate(draftTask.dueDate || formatDateToYYYYMMDD(new Date()));
      setDueTime(draftTask.dueTime || '');
      setPriority(draftTask.priority || 'medium');
      setCategoryId(draftTask.categoryId || categories[0]?.id || 'cat-work');
      setSubtasks(draftTask.subtasks || []);
      setReminders(draftTask.reminders || []);

      if (draftTask.recurring) {
        setRecurringType(draftTask.recurring.type);
        setIntervalHours(draftTask.recurring.intervalHours || 1);
        setWindowStart(draftTask.recurring.windowStart || '09:00');
        setWindowEnd(draftTask.recurring.windowEnd || '18:00');
      } else {
        setRecurringType('none');
      }
    } else {
      // Default blank task
      setTitle('');
      setDescription('');
      setDueDate(formatDateToYYYYMMDD(new Date()));
      setDueTime('12:00');
      setPriority('medium');
      setCategoryId(categories[0]?.id || 'cat-work');
      setSubtasks([]);
      setReminders([{ id: `rem-${Date.now()}`, time: '11:45', type: 'specific_time' }]);
      setRecurringType('none');
    }
  }, [isOpen, taskToEdit, draftTask, categories]);

  if (!isOpen) return null;

  const handleAddSubtask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    setSubtasks([
      ...subtasks,
      { id: `st-${Date.now()}-${Math.random()}`, title: newSubtaskTitle.trim(), completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((st) => st.id !== id));
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks(
      subtasks.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st))
    );
  };

  const handleAddReminder = () => {
    if (!newReminderTime) return;
    if (reminders.some((r) => r.time === newReminderTime)) return;

    setReminders([
      ...reminders,
      {
        id: `rem-${Date.now()}-${Math.random()}`,
        time: newReminderTime,
        type: 'specific_time',
      },
    ]);
  };

  const handleRemoveReminder = (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let recurring: RecurringConfig | undefined = undefined;
    if (recurringType !== 'none') {
      recurring = {
        type: recurringType as any,
        ...(recurringType === 'hourly_window' && {
          intervalHours,
          windowStart,
          windowEnd,
        }),
      };
    }

    const taskPayload: any = {
      title: title.trim(),
      dueDate,
      status: taskToEdit?.status || 'pending',
      priority,
      categoryId: categoryId || categories[0]?.id || 'cat-work',
      rolloverCount: taskToEdit?.rolloverCount || 0,
      isRolledOver: taskToEdit?.isRolledOver || false,
      reminders,
      subtasks,
      userId,
    };

    if (description.trim()) taskPayload.description = description.trim();
    if (dueTime) taskPayload.dueTime = dueTime;
    if (taskToEdit?.originalDueDate) taskPayload.originalDueDate = taskToEdit.originalDueDate;
    if (recurring) taskPayload.recurring = recurring;

    onSaveTask(taskPayload, taskToEdit?.id);

    onClose();
  };

  const rolloverInfo = taskToEdit ? getRolloverDisplayInfo(taskToEdit) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {taskToEdit ? 'Edit Task' : 'Create New Task'}
            </h2>
            {rolloverInfo && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-red-500 text-white">
                Rolled Over
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Rolled over alert if applicable */}
          {rolloverInfo && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex items-center gap-2.5 text-xs text-red-700 dark:text-red-300">
              <RotateCcw className="w-4 h-4 text-red-500 shrink-0" />
              <div>
                <p className="font-bold">Smart Rollover Preserved</p>
                <p className="text-[11px] opacity-90">{rolloverInfo.details}</p>
              </div>
            </div>
          )}

          {/* Title input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design review presentation"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/40 focus:border-[#3D75DE] text-sm font-medium"
            />
          </div>

          {/* Description input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add key notes, links or objectives..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/40 focus:border-[#3D75DE] text-xs resize-none"
            />
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Due Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/40 text-xs font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Due Time (Optional)
              </label>
              <div className="relative">
                <input
                  type="time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/40 text-xs font-medium"
                />
              </div>
            </div>
          </div>

          {/* Category & Priority Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3D75DE]/40 text-xs font-medium"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold capitalize transition-all border ${
                      priority === p
                        ? p === 'high'
                          ? 'bg-red-500 text-white border-red-500 shadow-xs shadow-red-500/30'
                          : p === 'medium'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-xs shadow-amber-500/30'
                          : 'bg-slate-700 text-white border-slate-700'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recurring Schedule */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 text-[#3D75DE]" />
                Recurring Interval
              </label>
              <span className="text-[11px] text-slate-400">Repeats automatically</span>
            </div>

            <select
              value={recurringType}
              onChange={(e) => setRecurringType(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              <option value="none">Does not repeat (One-time)</option>
              <option value="daily">Every day (Daily)</option>
              <option value="weekdays">Every weekday (Mon-Fri)</option>
              <option value="weekly">Every week</option>
              <option value="monthly">Every month</option>
              <option value="hourly_window">Hourly interval window (e.g. 9 AM–6 PM)</option>
            </select>

            {/* If Hourly Window selected */}
            {recurringType === 'hourly_window' && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2 text-xs animate-in fade-in">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600 dark:text-slate-400">Repeat every</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={intervalHours}
                    onChange={(e) => setIntervalHours(parseInt(e.target.value, 10) || 1)}
                    className="w-16 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center font-bold"
                  />
                  <span className="text-slate-600 dark:text-slate-400">hour(s) between:</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Start Time</span>
                    <input
                      type="time"
                      value={windowStart}
                      onChange={(e) => setWindowStart(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">End Time</span>
                    <input
                      type="time"
                      value={windowEnd}
                      onChange={(e) => setWindowEnd(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Multiple Reminders in a Day */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-[#3D75DE]" />
                Daily Reminders ({reminders.length})
              </label>
              <span className="text-[11px] text-slate-400">Multiple alerts per day</span>
            </div>

            {/* List of active reminders */}
            {reminders.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {reminders.map((rem) => (
                  <span
                    key={rem.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#3D75DE] dark:text-blue-400"
                  >
                    <Clock className="w-3 h-3" />
                    {rem.time}
                    <button
                      type="button"
                      onClick={() => handleRemoveReminder(rem.id)}
                      className="hover:text-red-500 ml-1"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Add new reminder input */}
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newReminderTime}
                onChange={(e) => setNewReminderTime(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddReminder}
                className="px-3 py-1.5 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-semibold flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Reminder
              </button>
            </div>
          </div>

          {/* Subtasks / Checklist */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-[#3D75DE]" />
                Subtasks / Checklist ({subtasks.length})
              </label>
            </div>

            {/* Subtasks list */}
            {subtasks.length > 0 && (
              <div className="space-y-1.5">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-2 p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div
                      onClick={() => handleToggleSubtask(st.id)}
                      className="flex items-center gap-2 flex-1 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={st.completed}
                        onChange={() => {}}
                        className="rounded text-[#3D75DE]"
                      />
                      <span
                        className={
                          st.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {st.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(st.id)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add new subtask input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Add a step or subtask..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs placeholder-slate-400 text-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={() => handleAddSubtask()}
                disabled={!newSubtaskTitle.trim()}
                className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-50 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Add
              </button>
            </div>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="px-5 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-sm shadow-[#3D75DE]/30 active:scale-95 transition-all"
          >
            {taskToEdit ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
};

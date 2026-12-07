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
  RotateCcw,
  Mic,
  SlidersHorizontal,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { Category, Priority, RecurringConfig, SubTask, Task, TaskReminder } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';
import { getRolloverDisplayInfo } from '../utils/rollover';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: Task | null;
  draftTask?: Partial<Task> | null;
  categories: Category[];
  userId: string;
  onSaveTask: (taskData: Omit<Task, 'id' | 'createdAt'>, taskId?: string) => void;
  onOpenVoiceInput?: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  taskToEdit,
  draftTask,
  categories,
  userId,
  onSaveTask,
  onOpenVoiceInput,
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
  const [customizeOpen, setCustomizeOpen] = useState(false);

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
      setCustomizeOpen(true);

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
      setCustomizeOpen(!!draftTask.description || !!draftTask.dueTime);

      if (draftTask.recurring) {
        setRecurringType(draftTask.recurring.type);
        setIntervalHours(draftTask.recurring.intervalHours || 1);
        setWindowStart(draftTask.recurring.windowStart || '09:00');
        setWindowEnd(draftTask.recurring.windowEnd || '18:00');
      } else {
        setRecurringType('none');
      }
    } else {
      setTitle('');
      setDescription('');
      setDueDate(formatDateToYYYYMMDD(new Date()));
      setDueTime('12:00');
      setPriority('medium');
      setCategoryId(categories[0]?.id || 'cat-work');
      setSubtasks([]);
      setReminders([{ id: `rem-${Date.now()}`, time: '11:45', type: 'specific_time' }]);
      setRecurringType('none');
      setCustomizeOpen(false);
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
  const todayStr = formatDateToYYYYMMDD(new Date());

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 overflow-y-auto bg-[#18183A]/45 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1B1D2C] shadow-2xl border border-[#ECE8F6] dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Mobile Sheet Drag Bar */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[#DED9EE] dark:bg-slate-700" />
        </div>

        {/* Header matching Screenshot 3 */}
        <div className="px-5 sm:px-6 pt-3 sm:pt-5 pb-2 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-[#18183A] dark:text-white tracking-tight">
                {taskToEdit ? 'Edit task' : 'What needs to be done?'}
              </h2>
              {rolloverInfo && (
                <span className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase bg-red-500 text-white">
                  Rolled Over
                </span>
              )}
            </div>
            <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-0.5">
              Just type and add. You can also use voice or quick tags.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#8D90A6] hover:text-[#18183A] dark:hover:text-slate-200 hover:bg-[#F7F5FC] dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="px-5 sm:px-6 pb-5 pt-2 overflow-y-auto space-y-4 flex-1">
          {rolloverInfo && (
            <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex items-center gap-2.5 text-xs text-red-700 dark:text-red-300">
              <RotateCcw className="w-4 h-4 text-red-500 shrink-0" />
              <div>
                <p className="font-bold">Smart Rollover Preserved</p>
                <p className="text-[11px] opacity-90">{rolloverInfo.details}</p>
              </div>
            </div>
          )}

          {/* Rounded Input + Circular Voice AI Mic Button matching Screenshot 3 */}
          <div className="flex items-center gap-2 p-2 pl-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-[#DFDAEF] dark:border-slate-700 focus-within:border-[#6D4AFF] focus-within:ring-2 focus-within:ring-[#6D4AFF]/20 transition-all">
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Finish project proposal"
              className="flex-1 bg-transparent text-sm font-semibold text-[#18183A] dark:text-white placeholder-[#8D90A6] focus:outline-none min-w-0"
            />
            {onOpenVoiceInput && (
              <button
                type="button"
                onClick={onOpenVoiceInput}
                title="Create with AI voice"
                className="w-10 h-10 rounded-full bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#6D4AFF]/30 active:scale-95 transition-all cursor-pointer"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* 3 Compact Pill Selectors: Date | Priority | Category matching Screenshot 3 */}
          <div className="grid grid-cols-3 gap-2">
            {/* Date */}
            <label className="relative flex items-center gap-1.5 px-2.5 py-2.5 rounded-2xl border border-[#DFDAEF] dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-[#6D4AFF]/50 cursor-pointer transition-colors min-w-0">
              <Calendar className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#A995FF] shrink-0" />
              <span className="text-xs font-semibold text-[#18183A] dark:text-white truncate tabular-nums">
                {dueDate === todayStr ? 'Today' : dueDate.slice(5)}
              </span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                aria-label="Due Date"
              />
            </label>

            {/* Priority */}
            <div className="relative flex items-center gap-1.5 px-2.5 py-2.5 rounded-2xl border border-[#DFDAEF] dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-[#6D4AFF]/50 transition-colors min-w-0">
              <Flag
                className={`w-3.5 h-3.5 shrink-0 ${
                  priority === 'high'
                    ? 'text-red-500'
                    : priority === 'medium'
                    ? 'text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#8D90A6]'
                }`}
              />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                aria-label="Priority"
                className="flex-1 bg-transparent text-xs font-semibold text-[#18183A] dark:text-white focus:outline-none capitalize cursor-pointer min-w-0"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {/* Category */}
            <div className="relative flex items-center gap-1.5 px-2.5 py-2.5 rounded-2xl border border-[#DFDAEF] dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-[#6D4AFF]/50 transition-colors min-w-0">
              <Tag className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#A995FF] shrink-0" />
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                aria-label="Category"
                className="flex-1 bg-transparent text-xs font-semibold text-[#18183A] dark:text-white focus:outline-none cursor-pointer min-w-0 truncate"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Collapsible "Customize task" Accordion matching Screenshot 3 */}
          <div className="rounded-2xl border border-[#DFDAEF] dark:border-slate-700/80 bg-[#FAF9FE] dark:bg-slate-800/40 overflow-hidden">
            <button
              type="button"
              onClick={() => setCustomizeOpen(!customizeOpen)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[#18183A] dark:text-white hover:bg-[#F3F0FF]/70 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="w-4 h-4 text-[#6D4AFF] dark:text-[#A995FF]" />
                <span>Customize task</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#6D4AFF] dark:text-[#A995FF] transition-transform duration-150 ${
                  customizeOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {customizeOpen && (
              <div className="p-4 pt-2 border-t border-[#ECE8F6] dark:border-slate-700/70 space-y-4 animate-in fade-in duration-150">
                {/* Description */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E7187] dark:text-slate-400 mb-1">
                    Description / Notes
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add key notes, links or objectives..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-[#18183A] dark:text-white border border-[#DFDAEF] dark:border-slate-700 focus:outline-none focus:border-[#6D4AFF] text-xs resize-none"
                  />
                </div>

                {/* Due Time & Recurring */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E7187] dark:text-slate-400 mb-1">
                      Due Time (Optional)
                    </label>
                    <input
                      type="time"
                      value={dueTime}
                      onChange={(e) => setDueTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-[#18183A] dark:text-white border border-[#DFDAEF] dark:border-slate-700 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6E7187] dark:text-slate-400 mb-1 flex items-center gap-1">
                      <Repeat className="w-3 h-3 text-[#6D4AFF]" />
                      Repeat
                    </label>
                    <select
                      value={recurringType}
                      onChange={(e) => setRecurringType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-[#18183A] dark:text-white border border-[#DFDAEF] dark:border-slate-700 text-xs font-medium"
                    >
                      <option value="none">Does not repeat</option>
                      <option value="daily">Every day</option>
                      <option value="weekdays">Weekdays (Mon-Fri)</option>
                      <option value="weekly">Every week</option>
                      <option value="monthly">Every month</option>
                      <option value="hourly_window">Hourly window</option>
                    </select>
                  </div>
                </div>

                {recurringType === 'hourly_window' && (
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-[#ECE8F6] dark:border-slate-700 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-[#6E7187]">Repeat every</span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={intervalHours}
                        onChange={(e) => setIntervalHours(parseInt(e.target.value, 10) || 1)}
                        className="w-16 px-2 py-1 rounded-lg bg-[#F7F5FC] dark:bg-slate-800 border border-[#DFDAEF] dark:border-slate-700 text-center font-bold"
                      />
                      <span className="text-[#6E7187]">hour(s) between:</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="time"
                        value={windowStart}
                        onChange={(e) => setWindowStart(e.target.value)}
                        className="w-full px-2 py-1 rounded-lg bg-[#F7F5FC] dark:bg-slate-800 border border-[#DFDAEF] dark:border-slate-700 font-medium"
                      />
                      <input
                        type="time"
                        value={windowEnd}
                        onChange={(e) => setWindowEnd(e.target.value)}
                        className="w-full px-2 py-1 rounded-lg bg-[#F7F5FC] dark:bg-slate-800 border border-[#DFDAEF] dark:border-slate-700 font-medium"
                      />
                    </div>
                  </div>
                )}

                {/* Daily Reminders */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#6E7187] dark:text-slate-400 flex items-center gap-1.5">
                    <Bell className="w-3 h-3 text-[#6D4AFF]" />
                    Daily Reminders ({reminders.length})
                  </label>
                  {reminders.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {reminders.map((rem) => (
                        <span
                          key={rem.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-[#DFDAEF] dark:border-slate-700 text-xs font-bold text-[#6D4AFF] dark:text-[#A995FF] tabular-nums"
                        >
                          <Clock className="w-3 h-3" />
                          {rem.time}
                          <button
                            type="button"
                            onClick={() => handleRemoveReminder(rem.id)}
                            className="hover:text-red-500 ml-0.5 cursor-pointer"
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={newReminderTime}
                      onChange={(e) => setNewReminderTime(e.target.value)}
                      className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#DFDAEF] dark:border-slate-700 text-xs font-medium text-[#18183A] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddReminder}
                      className="px-3 py-1.5 rounded-xl bg-[#EFEAFF] hover:bg-[#E4DCFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Reminder
                    </button>
                  </div>
                </div>

                {/* Subtasks */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#6E7187] dark:text-slate-400 flex items-center gap-1.5">
                    <CheckSquare className="w-3 h-3 text-[#6D4AFF]" />
                    Subtasks ({subtasks.length})
                  </label>
                  {subtasks.length > 0 && (
                    <div className="space-y-1.5">
                      {subtasks.map((st) => (
                        <div
                          key={st.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-[#DFDAEF] dark:border-slate-700 text-xs"
                        >
                          <div
                            onClick={() => handleToggleSubtask(st.id)}
                            className="flex items-center gap-2 flex-1 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={st.completed}
                              onChange={() => {}}
                              className="rounded accent-[#6D4AFF]"
                            />
                            <span
                              className={
                                st.completed
                                  ? 'line-through text-slate-400'
                                  : 'text-[#18183A] dark:text-slate-200'
                              }
                            >
                              {st.title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubtask(st.id)}
                            className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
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
                      className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[#DFDAEF] dark:border-slate-700 text-xs placeholder-[#8D90A6] text-[#18183A] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSubtask()}
                      disabled={!newSubtaskTitle.trim()}
                      className="px-3 py-1.5 rounded-xl bg-[#EFEAFF] dark:bg-slate-700 text-[#6D4AFF] dark:text-slate-200 disabled:opacity-40 text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Full-Width Electric Violet CTA matching Screenshot 3 */}
          <button
            type="submit"
            disabled={!title.trim()}
            className="w-full py-3.5 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-[#6D4AFF]/30 active:scale-99 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{taskToEdit ? 'Save Changes' : 'Add Task'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

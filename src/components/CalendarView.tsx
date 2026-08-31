import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  RotateCcw,
  CheckCircle2,
  Clock,
  Flame,
} from 'lucide-react';
import { Category, Task } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';
import { TaskCard } from './TaskCard';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  onToggleComplete: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: Task) => void;
  onOpenQuickAddForDate: (dateStr: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  categories,
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onOpenQuickAddForDate,
}) => {
  const today = new Date();
  const todayStr = formatDateToYYYYMMDD(today);

  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    setSelectedDate(formatDateToYYYYMMDD(now));
  };

  // Build calendar matrix (days)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday

    const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days: {
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
    }[] = [];

    // Previous month padding
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const mStr = String(prevMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      days.push({
        dateStr: `${prevYear}-${mStr}-${dStr}`,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInCurrentMonth; d++) {
      const mStr = String(currentMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${currentYear}-${mStr}-${dStr}`;
      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
      });
    }

    // Next month padding to complete 35 or 42 grid slots
    const totalSlots = days.length > 35 ? 42 : 35;
    const remaining = totalSlots - days.length;
    for (let d = 1; d <= remaining; d++) {
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      const mStr = String(nextMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      days.push({
        dateStr: `${nextYear}-${mStr}-${dStr}`,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    return days;
  }, [currentYear, currentMonth, todayStr]);

  // Map pending tasks by date (completed tasks stay strictly in the sidebar Completed Archive)
  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    tasks.filter((t) => t.status === 'pending').forEach((task) => {
      const list = map.get(task.dueDate) || [];
      list.push(task);
      map.set(task.dueDate, list);
    });
    return map;
  }, [tasks]);

  const selectedDateTasks = tasksByDate.get(selectedDate) || [];
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const formattedSelectedDate = useMemo(() => {
    try {
      const d = new Date(selectedDate + 'T00:00:00');
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Calendar Header & Month Navigation (Compact) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] flex items-center justify-center font-bold">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {monthNames[currentMonth]} {currentYear}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Interactive monthly schedule & rollover tracker
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleJumpToday}
            className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
          >
            Today
          </button>
          <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid + Selected Day Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly Calendar Grid (Compact Size) */}
        <div className="lg:col-span-2 p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          {/* Day of week headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Days Grid (Scaled Down) */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarDays.map((day) => {
              const dayTasks = tasksByDate.get(day.dateStr) || [];
              const pendingCount = dayTasks.filter((t) => t.status === 'pending').length;
              const completedCount = dayTasks.filter((t) => t.status === 'completed').length;
              const rolledOverCount = dayTasks.filter((t) => t.status === 'pending' && t.isRolledOver).length;

              const isSelected = selectedDate === day.dateStr;

              return (
                <div
                  key={day.dateStr}
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={`min-h-[46px] sm:min-h-[56px] p-1 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#3D75DE] ring-2 ring-[#3D75DE]/20 bg-blue-50/40 dark:bg-blue-950/30'
                      : day.isToday
                      ? 'border-blue-300 dark:border-blue-800 bg-blue-50/20 dark:bg-blue-950/10'
                      : day.isCurrentMonth
                      ? 'border-slate-100 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                      : 'border-transparent opacity-40 bg-slate-50/50 dark:bg-slate-900/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                        day.isToday
                          ? 'bg-[#3D75DE] text-white shadow-xs'
                          : day.isCurrentMonth
                          ? 'text-slate-800 dark:text-slate-200'
                          : 'text-slate-400 dark:text-slate-600'
                      }`}
                    >
                      {day.dayNumber}
                    </span>

                    {/* Rolled over icon badge if any */}
                    {rolledOverCount > 0 && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"
                        title={`${rolledOverCount} Rolled Over`}
                      />
                    )}
                  </div>

                  {/* Task Mini Badges in Day Cell (Smaller Font) */}
                  <div className="space-y-0.5 my-0.5">
                    {dayTasks.slice(0, 2).map((t) => (
                      <div
                        key={t.id}
                        className={`text-[8px] sm:text-[9px] px-1 py-0.2 rounded truncate font-medium ${
                          t.status === 'completed'
                            ? 'line-through bg-slate-100 dark:bg-slate-800 text-slate-400'
                            : t.isRolledOver
                            ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400 font-bold'
                            : 'bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-300'
                        }`}
                      >
                        {t.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="text-[8px] text-slate-400 pl-0.5 font-semibold">
                        +{dayTasks.length - 2} more
                      </div>
                    )}
                  </div>

                  {/* Bottom summary dots */}
                  <div className="flex items-center gap-1 text-[8px] text-slate-400">
                    {completedCount > 0 && (
                      <span className="text-emerald-500 font-bold">✓{completedCount}</span>
                    )}
                    {pendingCount > 0 && (
                      <span className="text-amber-500 font-bold">●{pendingCount}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Date Agenda Side Panel (Compact Tasks under Calendar) */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Selected Day
                </p>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {formattedSelectedDate}
                </h3>
              </div>
              <button
                onClick={() => onOpenQuickAddForDate(selectedDate)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </div>

            {/* List of tasks for this date (Smaller Cards & Smaller Font) */}
            {selectedDateTasks.length === 0 ? (
              <div className="text-center py-8 px-3 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <p className="text-xs text-slate-400">No tasks scheduled on this day.</p>
                <button
                  onClick={() => onOpenQuickAddForDate(selectedDate)}
                  className="mt-1.5 text-xs font-bold text-[#3D75DE] hover:underline"
                >
                  + Add task for {selectedDate}
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {selectedDateTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    category={categoryMap.get(task.categoryId)}
                    compact={true}
                    onToggleComplete={onToggleComplete}
                    onToggleSubtask={onToggleSubtask}
                    onEditTask={onEditTask}
                    onDeleteTask={onDeleteTask}
                    onDuplicateTask={onDuplicateTask}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>{selectedDateTasks.length} tasks total</span>
            <span>
              {selectedDateTasks.filter((t) => t.status === 'completed').length} completed
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  RotateCcw,
  CheckCircle2,
  Clock,
  Flame,
  LayoutGrid,
  CalendarDays,
  CalendarRange,
  Columns,
  List,
} from 'lucide-react';
import { Category, Task, CalendarViewMode } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';
import { TaskCard } from './TaskCard';
import { TimeBlockingPlanner } from './TimeBlockingPlanner';

interface CalendarViewProps {
  tasks: Task[];
  categories: Category[];
  initialMode?: CalendarViewMode;
  onToggleComplete: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onDuplicateTask: (task: Task) => void;
  onOpenQuickAddForDate: (dateStr: string) => void;
  onOpenShareModal?: (dateStr: string, tasks: Task[]) => void;
  onUpdateTaskTime?: (task: Task, timeStr: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  categories,
  initialMode = 'month',
  onToggleComplete,
  onToggleSubtask,
  onEditTask,
  onDeleteTask,
  onDuplicateTask,
  onOpenQuickAddForDate,
  onOpenShareModal,
  onUpdateTaskTime,
}) => {
  const today = new Date();
  const todayStr = formatDateToYYYYMMDD(today);

  const [viewMode, setViewMode] = useState<CalendarViewMode>(initialMode);
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  useEffect(() => {
    if (initialMode) {
      setViewMode(initialMode);
    }
  }, [initialMode]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrev = () => {
    if (viewMode === 'day' || viewMode === 'timeline') {
      const d = new Date(selectedDate + 'T00:00:00');
      d.setDate(d.getDate() - 1);
      const newStr = formatDateToYYYYMMDD(d);
      setSelectedDate(newStr);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
    } else if (viewMode === 'week') {
      const d = new Date(selectedDate + 'T00:00:00');
      d.setDate(d.getDate() - 7);
      const newStr = formatDateToYYYYMMDD(d);
      setSelectedDate(newStr);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
    } else {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    }
  };

  const handleNext = () => {
    if (viewMode === 'day' || viewMode === 'timeline') {
      const d = new Date(selectedDate + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      const newStr = formatDateToYYYYMMDD(d);
      setSelectedDate(newStr);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
    } else if (viewMode === 'week') {
      const d = new Date(selectedDate + 'T00:00:00');
      d.setDate(d.getDate() + 7);
      const newStr = formatDateToYYYYMMDD(d);
      setSelectedDate(newStr);
      setCurrentMonth(d.getMonth());
      setCurrentYear(d.getFullYear());
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    setSelectedDate(formatDateToYYYYMMDD(now));
  };

  // Build calendar matrix (days) for Month view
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

  // Week days for Week view (7 days starting from Monday of selectedDate)
  const weekDays = useMemo(() => {
    const curr = new Date(selectedDate + 'T00:00:00');
    const dayOfWeek = curr.getDay(); // 0 is Sun, 1 is Mon
    const diff = curr.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // adjust when day is sunday
    const monday = new Date(curr.setDate(diff));

    const list: { dateStr: string; dayName: string; dayNumber: number; isToday: boolean }[] = [];
    for (let i = 0; i < 7; i++) {
      const next = new Date(monday);
      next.setDate(monday.getDate() + i);
      const str = formatDateToYYYYMMDD(next);
      list.push({
        dateStr: str,
        dayName: next.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: next.getDate(),
        isToday: str === todayStr,
      });
    }
    return list;
  }, [selectedDate, todayStr]);

  // Map pending tasks by date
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
      {/* Calendar Header with Segments: Day | Week | Month | Timeline */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] flex items-center justify-center font-bold">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {viewMode === 'month' && `${monthNames[currentMonth]} ${currentYear}`}
              {viewMode === 'week' && `Week of ${weekDays[0]?.dateStr} to ${weekDays[6]?.dateStr}`}
              {(viewMode === 'day' || viewMode === 'timeline') && formattedSelectedDate}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Interactive schedule, time-blocking, and rollover planner
            </p>
          </div>
        </div>

        {/* Mode Switcher + Prev / Next Controls */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap self-start sm:self-auto">
          {/* Segmented View Mode Switcher */}
          <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'day'
                  ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Day
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'month'
                  ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Timeline
            </button>
          </div>

          <button
            type="button"
            onClick={handleJumpToday}
            className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            Today
          </button>
          <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              title="Previous"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              title="Next"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Month View */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-in fade-in">
          {/* Monthly Calendar Grid */}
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

            {/* Matrix of Days */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                const dayTasks = tasksByDate.get(day.dateStr) || [];
                const isSelected = selectedDate === day.dateStr;
                const hasRolledOver = dayTasks.some((t) => t.isRolledOver);

                return (
                  <button
                    key={`${day.dateStr}-${idx}`}
                    type="button"
                    onClick={() => setSelectedDate(day.dateStr)}
                    className={`min-h-[56px] sm:min-h-[64px] p-1.5 rounded-xl text-left border flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#3D75DE] bg-blue-50/50 dark:bg-blue-950/40 ring-1 ring-[#3D75DE] shadow-xs'
                        : day.isToday
                        ? 'border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-800/80 font-bold'
                        : day.isCurrentMonth
                        ? 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                        : 'border-transparent bg-slate-50/40 dark:bg-slate-900/30 opacity-40 hover:opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-[11px] font-bold ${
                          day.isToday
                            ? 'w-5 h-5 rounded-full bg-[#3D75DE] text-white flex items-center justify-center text-[10px]'
                            : day.isCurrentMonth
                            ? 'text-slate-800 dark:text-slate-200'
                            : 'text-slate-400'
                        }`}
                      >
                        {day.dayNumber}
                      </span>

                      {hasRolledOver && (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      )}
                    </div>

                    {/* Task Pills on Day Cell */}
                    <div className="space-y-0.5 mt-1 w-full">
                      {dayTasks.slice(0, 2).map((t) => {
                        const cat = categoryMap.get(t.categoryId);
                        return (
                          <div
                            key={t.id}
                            className="text-[9px] px-1 py-0.2 rounded truncate font-medium text-white shadow-2xs"
                            style={{ backgroundColor: cat?.color || '#3D75DE' }}
                          >
                            {t.title}
                          </div>
                        );
                      })}
                      {dayTasks.length > 2 && (
                        <div className="text-[8px] font-bold text-slate-400 pl-0.5">
                          +{dayTasks.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Tasks Panel */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5 mb-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {formattedSelectedDate}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {selectedDateTasks.length}{' '}
                    {selectedDateTasks.length === 1 ? 'task scheduled' : 'tasks scheduled'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuickAddForDate(selectedDate)}
                  className="p-1 rounded-lg bg-[#3D75DE] text-white hover:bg-blue-600 transition-colors shadow-2xs cursor-pointer"
                  title="Add Task for Date"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>

              {selectedDateTasks.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Clock className="w-6 h-6 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-400">No tasks due on this date.</p>
                  <button
                    type="button"
                    onClick={() => onOpenQuickAddForDate(selectedDate)}
                    className="text-xs font-bold text-[#3D75DE] hover:underline cursor-pointer"
                  >
                    + Schedule a Task
                  </button>
                </div>
              ) : (
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {selectedDateTasks.map((task) => (
                    <TaskCard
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
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenQuickAddForDate(selectedDate)}
              className="mt-3 w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task for {selectedDate}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mode 2: Week View */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5 animate-in fade-in">
          {weekDays.map((day) => {
            const dayTasks = tasksByDate.get(day.dateStr) || [];
            const isSelected = selectedDate === day.dateStr;

            return (
              <div
                key={day.dateStr}
                className={`p-2.5 rounded-2xl border flex flex-col justify-between min-h-[360px] transition-all ${
                  day.isToday
                    ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-300 dark:border-blue-800 ring-1 ring-blue-400/30'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  {/* Header of Column */}
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {day.dayName}
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-sm font-bold ${
                            day.isToday
                              ? 'text-[#3D75DE] dark:text-blue-400 font-extrabold'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {day.dayNumber}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenQuickAddForDate(day.dateStr)}
                      className="p-1 rounded-md text-slate-400 hover:text-[#3D75DE] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Add task for this day"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Task list for this day */}
                  <div className="space-y-1.5 max-h-[380px] overflow-y-auto">
                    {dayTasks.length === 0 ? (
                      <p className="text-[10px] text-slate-400 py-4 text-center">No tasks</p>
                    ) : (
                      dayTasks.map((t) => {
                        const cat = categoryMap.get(t.categoryId);
                        return (
                          <div
                            key={t.id}
                            onClick={() => onEditTask(t)}
                            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 hover:border-[#3D75DE] transition-all cursor-pointer space-y-1 shadow-2xs"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: cat?.color || '#3D75DE' }}
                              />
                              {t.dueTime && (
                                <span className="text-[9px] font-semibold text-slate-500">
                                  {t.dueTime}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 line-clamp-2">
                              {t.title}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenQuickAddForDate(day.dateStr)}
                  className="mt-2 w-full py-1 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-center cursor-pointer"
                >
                  + Add
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Mode 3: Day View */}
      {viewMode === 'day' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Scheduled Tasks for {formattedSelectedDate}
              </h3>
              <p className="text-[11px] text-slate-400">
                {selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'} planned
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenQuickAddForDate(selectedDate)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#3D75DE] text-white text-xs font-bold shadow-xs hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          {selectedDateTasks.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <CalendarIcon className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-500">No tasks due on this day</p>
              <button
                type="button"
                onClick={() => onOpenQuickAddForDate(selectedDate)}
                className="text-xs font-bold text-[#3D75DE] hover:underline cursor-pointer"
              >
                + Schedule a task now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedDateTasks.map((task) => (
                <TaskCard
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
          )}
        </div>
      )}

      {/* Mode 4: Timeline View (Time-blocking Hourly Planner) */}
      {viewMode === 'timeline' && (
        <TimeBlockingPlanner
          tasks={tasks}
          categories={categories}
          onToggleComplete={onToggleComplete}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onQuickAddForHour={(dStr, tStr) => onOpenQuickAddForDate(dStr)}
          onOpenShareModal={onOpenShareModal}
          onUpdateTaskTime={onUpdateTaskTime}
        />
      )}
    </div>
  );
};

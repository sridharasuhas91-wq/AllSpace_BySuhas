import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  Search,
  CalendarCheck,
  X,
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
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  // Monday-first Calendar Matrix matching Screenshot 4 (M T W T F S S)
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    // Convert JS getDay() (0=Sun..6=Sat) to Monday-first offset (0=Mon..6=Sun)
    const startingOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const days: {
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSunday: boolean;
    }[] = [];

    for (let i = startingOffset - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const mStr = String(prevMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${prevYear}-${mStr}-${dStr}`;
      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: false,
        isSunday: days.length % 7 === 6,
      });
    }

    for (let d = 1; d <= daysInCurrentMonth; d++) {
      const mStr = String(currentMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${currentYear}-${mStr}-${dStr}`;
      days.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        isSunday: days.length % 7 === 6,
      });
    }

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
        isSunday: days.length % 7 === 6,
      });
    }

    return days;
  }, [currentYear, currentMonth, todayStr]);

  const weekDays = useMemo(() => {
    const curr = new Date(selectedDate + 'T00:00:00');
    const dayOfWeek = curr.getDay();
    const diff = curr.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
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

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    const q = searchQuery.trim().toLowerCase();
    tasks
      .filter((t) => t.status === 'pending')
      .filter((t) => !q || t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
      .forEach((task) => {
        const list = map.get(task.dueDate) || [];
        list.push(task);
        map.set(task.dueDate, list);
      });
    return map;
  }, [tasks, searchQuery]);

  const selectedDateTasks = tasksByDate.get(selectedDate) || [];
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const selectedDateObj = useMemo(() => new Date(selectedDate + 'T00:00:00'), [selectedDate]);
  const selectedDayNum = selectedDateObj.getDate();
  const selectedWeekday = selectedDateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const selectedShortMonth = selectedDateObj.toLocaleDateString('en-US', { month: 'short' });

  const formattedSelectedDate = useMemo(() => {
    try {
      return selectedDateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDateObj, selectedDate]);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Bar matching Screenshot 4 + Desktop Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div className="flex items-center justify-between sm:justify-start gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#18183A] dark:text-white tracking-tight">
              {viewMode === 'month' && `${monthNames[currentMonth]}`}
              {viewMode === 'week' && `Week of ${weekDays[0]?.dayNumber} ${monthNames[currentMonth]}`}
              {(viewMode === 'day' || viewMode === 'timeline') && formattedSelectedDate}
            </h2>
            {viewMode === 'month' && (
              <span className="text-sm font-semibold text-[#8D90A6] tabular-nums">
                {currentYear}
              </span>
            )}
          </div>

          {/* Mobile right-side quick Search + [Today] square badge matching Screenshot 4 */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSearch((prev) => !prev)}
              className="w-9 h-9 rounded-xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 flex items-center justify-center text-[#18183A] dark:text-white cursor-pointer"
              aria-label="Search schedule"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleJumpToday}
              className="w-8 h-8 rounded-xl border-2 border-[#18183A] dark:border-slate-300 text-[#18183A] dark:text-white text-xs font-extrabold flex items-center justify-center tabular-nums cursor-pointer"
              title="Jump to Today"
            >
              {today.getDate()}
            </button>
          </div>
        </div>

        {/* Mode Switcher + Prev / Next + Desktop Search & Today */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center p-1 rounded-2xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card">
            {(['day', 'week', 'month', 'timeline'] as CalendarViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                  viewMode === mode
                    ? 'bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF]'
                    : 'text-[#6E7187] dark:text-slate-400 hover:text-[#18183A] dark:hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowSearch((prev) => !prev)}
            className={`hidden sm:flex w-9 h-9 rounded-2xl border items-center justify-center transition-colors cursor-pointer ${
              showSearch
                ? 'bg-[#EFEAFF] border-[#6D4AFF]/30 text-[#6D4AFF]'
                : 'bg-white dark:bg-[#1B1D2C] border-[#ECE8F6] dark:border-slate-800 text-[#18183A] dark:text-white'
            }`}
            title="Filter calendar tasks"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleJumpToday}
            className="hidden sm:flex w-8 h-8 rounded-xl border-2 border-[#18183A] dark:border-slate-300 text-[#18183A] dark:text-white text-xs font-extrabold items-center justify-center tabular-nums hover:bg-[#EFEAFF] hover:border-[#6D4AFF] hover:text-[#6D4AFF] transition-colors cursor-pointer"
            title="Jump to Today"
          >
            {today.getDate()}
          </button>

          <div className="flex items-center rounded-2xl bg-white dark:bg-[#1B1D2C] p-0.5 border border-[#ECE8F6] dark:border-slate-800">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1.5 rounded-xl hover:bg-[#F7F5FC] dark:hover:bg-slate-800 text-[#18183A] dark:text-slate-300 transition-colors cursor-pointer"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="p-1.5 rounded-xl hover:bg-[#F7F5FC] dark:hover:bg-slate-800 text-[#18183A] dark:text-slate-300 transition-colors cursor-pointer"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {showSearch && (
        <div className="relative animate-in fade-in duration-150">
          <Search className="w-4 h-4 text-[#8D90A6] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tasks on calendar..."
            className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-white dark:bg-[#1B1D2C] border border-[#DFDAEF] dark:border-slate-800 text-xs text-[#18183A] dark:text-white placeholder-[#8D90A6] focus:outline-none focus:border-[#6D4AFF]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8D90A6] hover:text-[#18183A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Mode 1: Month View matching Screenshot 4 */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-in fade-in">
          {/* Monthly Calendar Grid */}
          <div className="lg:col-span-8 p-3 sm:p-5 rounded-3xl bg-white/85 dark:bg-[#1B1D2C]/90 border border-[#ECE8F6] dark:border-slate-800 allspace-card">
            {/* M T W T F S S Header with Sunday in coral red */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[#6E7187] dark:text-slate-400 mb-2">
              <div>M</div>
              <div>T</div>
              <div>W</div>
              <div>T</div>
              <div>F</div>
              <div>S</div>
              <div className="text-rose-500">S</div>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((day, idx) => {
                const dayTasks = tasksByDate.get(day.dateStr) || [];
                const isSelected = selectedDate === day.dateStr;

                return (
                  <button
                    key={`${day.dateStr}-${idx}`}
                    type="button"
                    onClick={() => setSelectedDate(day.dateStr)}
                    className={`min-h-[58px] sm:min-h-[74px] p-1.5 sm:p-2 rounded-2xl text-left border flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-2 border-[#6D4AFF] bg-[#EFEAFF]/45 dark:bg-[#6D4AFF]/15 shadow-xs'
                        : day.isCurrentMonth
                        ? 'border-[#F1EEF9] dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-[#D5CCF7] dark:hover:border-slate-700'
                        : 'border-transparent bg-[#F7F5FC]/60 dark:bg-slate-900/30 opacity-45 hover:opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          day.isToday
                            ? 'px-2 py-0.5 rounded-lg bg-[#6D4AFF] text-white text-[11px]'
                            : !day.isCurrentMonth
                            ? day.isSunday
                              ? 'text-rose-400'
                              : 'text-[#8D90A6]'
                            : day.isSunday
                            ? 'text-rose-500'
                            : 'text-[#18183A] dark:text-slate-200'
                        }`}
                      >
                        {day.dayNumber}
                      </span>
                    </div>

                    {/* Task bars/dots */}
                    <div className="space-y-0.5 mt-1 w-full">
                      {dayTasks.slice(0, 2).map((t) => {
                        const cat = categoryMap.get(t.categoryId);
                        return (
                          <div
                            key={t.id}
                            className="text-[9px] px-1.5 py-0.5 rounded-md truncate font-semibold text-white"
                            style={{ backgroundColor: cat?.color || '#6D4AFF' }}
                          >
                            {t.title}
                          </div>
                        );
                      })}
                      {dayTasks.length > 2 && (
                        <div className="text-[9px] font-bold text-[#6E7187] pl-0.5 tabular-nums">
                          +{dayTasks.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Agenda Panel matching Screenshot 4 */}
          <div className="lg:col-span-4 p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card flex flex-col justify-between min-h-[260px]">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#F1EEF9] dark:border-slate-800">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-[#18183A] dark:text-white tabular-nums">
                    {selectedDayNum}
                  </span>
                  <span className="text-sm font-medium text-[#6E7187] dark:text-slate-400">
                    {selectedWeekday}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#8D90A6] tabular-nums">
                  {selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'}
                </span>
              </div>

              {selectedDateTasks.length === 0 ? (
                <div className="py-10 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F3F0FF] dark:bg-slate-800 text-[#8D90A6] flex items-center justify-center mx-auto">
                    <CalendarCheck className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-medium text-[#6E7187] dark:text-slate-400">
                    Tap to add a task to this day.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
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

            {/* Floating Pill CTA matching Screenshot 4 ("Add on 7 Dec  +") */}
            <button
              type="button"
              onClick={() => onOpenQuickAddForDate(selectedDate)}
              className="mt-4 w-full py-3.5 px-5 rounded-full bg-[#FAF9FE] dark:bg-slate-800/80 hover:bg-[#EFEAFF] dark:hover:bg-[#6D4AFF]/20 border border-[#ECE8F6] dark:border-slate-700 text-sm font-bold text-[#18183A] dark:text-white flex items-center justify-between transition-all shadow-sm cursor-pointer"
            >
              <span>
                Add on {selectedDayNum} {selectedShortMonth}
              </span>
              <Plus className="w-5 h-5 text-[#6D4AFF] dark:text-[#A995FF] stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}

      {/* Mode 2: Week View */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 animate-in fade-in">
          {weekDays.map((day) => {
            const dayTasks = tasksByDate.get(day.dateStr) || [];

            return (
              <div
                key={day.dateStr}
                className={`p-3 rounded-3xl border flex flex-col justify-between min-h-[340px] transition-all allspace-card ${
                  day.isToday
                    ? 'bg-[#FAF8FF] dark:bg-[#6D4AFF]/10 border-[#6D4AFF]/50 ring-1 ring-[#6D4AFF]/25'
                    : 'bg-white dark:bg-[#1B1D2C] border-[#ECE8F6] dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-[#F1EEF9] dark:border-slate-800 pb-2 mb-2.5">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8D90A6]">
                        {day.dayName}
                      </span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span
                          className={`text-sm font-extrabold tabular-nums ${
                            day.isToday
                              ? 'px-2 py-0.5 rounded-lg bg-[#6D4AFF] text-white text-xs'
                              : 'text-[#18183A] dark:text-slate-200'
                          }`}
                        >
                          {day.dayNumber}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenQuickAddForDate(day.dateStr)}
                      className="p-1.5 rounded-xl text-[#6D4AFF] hover:bg-[#EFEAFF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Add task for this day"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1.5 max-h-[380px] overflow-y-auto">
                    {dayTasks.length === 0 ? (
                      <p className="text-[11px] text-[#8D90A6] py-4 text-center">No tasks</p>
                    ) : (
                      dayTasks.map((t) => {
                        const cat = categoryMap.get(t.categoryId);
                        return (
                          <div
                            key={t.id}
                            onClick={() => onEditTask(t)}
                            className="p-2.5 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800/80 border border-[#ECE8F6] dark:border-slate-800 hover:border-[#6D4AFF] transition-all cursor-pointer space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: cat?.color || '#6D4AFF' }}
                              />
                              {t.dueTime && (
                                <span className="text-[9px] font-semibold text-[#6E7187] tabular-nums">
                                  {t.dueTime}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-semibold text-[#18183A] dark:text-slate-200 line-clamp-2">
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
                  className="mt-2 w-full py-1.5 rounded-xl text-[11px] font-bold text-[#6D4AFF] hover:bg-[#EFEAFF] dark:hover:bg-slate-800 transition-colors text-center cursor-pointer"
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
        <div className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-[#F1EEF9] dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#18183A] dark:text-white">
                Scheduled Tasks for {formattedSelectedDate}
              </h3>
              <p className="text-[11px] text-[#6E7187] dark:text-slate-400">
                {selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'} planned
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenQuickAddForDate(selectedDate)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          {selectedDateTasks.length === 0 ? (
            <div className="py-12 text-center space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center mx-auto">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-[#6E7187]">No tasks due on this day</p>
              <button
                type="button"
                onClick={() => onOpenQuickAddForDate(selectedDate)}
                className="text-xs font-bold text-[#6D4AFF] hover:underline cursor-pointer"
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

      {/* Mode 4: Timeline View */}
      {viewMode === 'timeline' && (
        <TimeBlockingPlanner
          tasks={tasks}
          categories={categories}
          onToggleComplete={onToggleComplete}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onQuickAddForHour={(dStr) => onOpenQuickAddForDate(dStr)}
          onOpenShareModal={onOpenShareModal}
          onUpdateTaskTime={onUpdateTaskTime}
        />
      )}
    </div>
  );
};

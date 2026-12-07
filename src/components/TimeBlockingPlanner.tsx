import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  CheckCircle2,
  Circle,
  Flag,
  Briefcase,
  User,
  Heart,
  CreditCard,
  BookOpen,
  Zap,
  Coffee,
  Share2,
  Check,
  CalendarCheck,
} from 'lucide-react';
import { Category, Task } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';
import { soundFx } from '../utils/audio';

interface TimeBlockingPlannerProps {
  tasks: Task[];
  categories: Category[];
  onToggleComplete: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onQuickAddForHour: (dateStr: string, timeStr: string) => void;
  onOpenShareModal?: (dateStr: string, tasks: Task[]) => void;
  onUpdateTaskTime?: (task: Task, timeStr: string) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Briefcase: <Briefcase className="w-3.5 h-3.5" />,
  User: <User className="w-3.5 h-3.5" />,
  Flag: <Flag className="w-3.5 h-3.5" />,
  Heart: <Heart className="w-3.5 h-3.5" />,
  CreditCard: <CreditCard className="w-3.5 h-3.5" />,
  BookOpen: <BookOpen className="w-3.5 h-3.5" />,
};

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 6:00 AM to 11:00 PM (23:00)

export const TimeBlockingPlanner: React.FC<TimeBlockingPlannerProps> = ({
  tasks,
  categories,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onQuickAddForHour,
  onOpenShareModal,
  onUpdateTaskTime,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(() => formatDateToYYYYMMDD(new Date()));
  const [currentMinuteOfDay, setCurrentMinuteOfDay] = useState<number>(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });
  const [selectedHourForAssign, setSelectedHourForAssign] = useState<number | null>(null);

  // Update current time indicator every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentMinuteOfDay(now.getHours() * 60 + now.getMinutes());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  // Tasks for the selected date
  const dateTasks = useMemo(() => {
    return tasks.filter((t) => t.dueDate === selectedDate);
  }, [tasks, selectedDate]);

  // Scheduled tasks (tasks with dueTime)
  const scheduledTasksByHour = useMemo(() => {
    const map = new Map<number, Task[]>();
    HOURS.forEach((h) => map.set(h, []));

    dateTasks.forEach((task) => {
      if (task.dueTime) {
        const parts = task.dueTime.split(':');
        const hour = parseInt(parts[0], 10);
        if (!isNaN(hour) && hour >= 6 && hour <= 23) {
          const list = map.get(hour) || [];
          list.push(task);
          map.set(hour, list);
        }
      }
    });

    return map;
  }, [dateTasks]);

  // Unscheduled tasks for this date (no dueTime set)
  const unscheduledTasks = useMemo(() => {
    return dateTasks.filter((t) => !t.dueTime);
  }, [dateTasks]);

  // Calculate day stats
  const completedCount = useMemo(() => dateTasks.filter((t) => t.status === 'completed').length, [dateTasks]);
  const scheduledCount = useMemo(() => dateTasks.filter((t) => !!t.dueTime).length, [dateTasks]);
  const totalCount = dateTasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Date Navigation
  const handlePrevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(formatDateToYYYYMMDD(d));
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    setSelectedDate(formatDateToYYYYMMDD(d));
  };

  const handleToday = () => {
    setSelectedDate(formatDateToYYYYMMDD(new Date()));
  };

  const isToday = selectedDate === formatDateToYYYYMMDD(new Date());

  const formattedDateTitle = useMemo(() => {
    const d = new Date(selectedDate + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDate]);

  // Helper to format hour label (e.g. 9 -> "09:00 AM")
  const formatHourLabel = (h: number) => {
    const ampm = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH}:00 ${ampm}`;
  };

  const handleAssignTaskToHour = (task: Task, hour: number) => {
    const formattedTime = `${hour.toString().padStart(2, '0')}:00`;
    if (onUpdateTaskTime) {
      onUpdateTaskTime(task, formattedTime);
    } else {
      onEditTask({ ...task, dueTime: formattedTime, dueDate: selectedDate });
    }
    setSelectedHourForAssign(null);
    soundFx.playPop();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Day Navigation Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#ECE8F6] dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-extrabold text-[#18183A] dark:text-white">
              Time-Blocking Day Planner
            </h1>
          </div>
          <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-1">
            Visual hourly timeline to plan focused work sessions and eliminate multitasking.
          </p>
        </div>

        {/* Date Selector & Share Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 rounded-2xl p-1 shadow-2xs">
            <button
              type="button"
              onClick={handlePrevDay}
              className="p-1.5 text-slate-500 hover:text-[#18183A] dark:hover:text-white rounded-xl hover:bg-[#F7F5FC] dark:hover:bg-slate-800"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              className={`px-3 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                isToday
                  ? 'bg-[#6D4AFF] text-white shadow-2xs'
                  : 'text-[#6E7187] dark:text-slate-300 hover:bg-[#F7F5FC] dark:hover:bg-slate-800'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNextDay}
              className="p-1.5 text-slate-500 hover:text-[#18183A] dark:hover:text-white rounded-xl hover:bg-[#F7F5FC] dark:hover:bg-slate-800"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 rounded-2xl text-[#18183A] dark:text-slate-200 shadow-2xs"
          />

          {onOpenShareModal && (
            <button
              type="button"
              onClick={() => onOpenShareModal(selectedDate, dateTasks)}
              className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 hover:bg-[#F7F5FC] dark:hover:bg-slate-800 text-[#18183A] dark:text-slate-200 rounded-2xl shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Share or Print Timeline"
            >
              <Share2 className="w-3.5 h-3.5 text-[#6D4AFF]" />
              <span>Export / Print</span>
            </button>
          )}
        </div>
      </div>

      {/* Day Overview Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#6D4AFF] text-white flex items-center justify-center font-bold text-lg shadow-xs tabular-nums">
            {new Date(selectedDate + 'T00:00:00').getDate()}
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#18183A] dark:text-white">
              {formattedDateTitle}
            </h2>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-[#6E7187] dark:text-slate-400 tabular-nums">
              <span>{totalCount} tasks total</span>
              <span>•</span>
              <span className="text-[#6D4AFF] font-semibold">{scheduledCount} time-blocked</span>
              <span>•</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{completedCount} completed</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Rate */}
        <div className="flex items-center gap-3 md:w-64">
          <div className="flex-1">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#6E7187] dark:text-slate-400 mb-1">
              <span>Day Completion</span>
              <span className="font-bold text-[#18183A] dark:text-white tabular-nums">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#F0ECF9] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Timeline (Time Blocks) + Right Sidebar (Unscheduled Tasks) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hourly Timeline (Columns 1-8) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="bg-white dark:bg-[#1B1D2C] rounded-3xl border border-[#ECE8F6] dark:border-slate-800 allspace-card overflow-hidden p-4 sm:p-5">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#F0ECF9] dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8E92A8]">
                Timeline Slots (06:00 – 23:00)
              </span>
              <span className="text-[11px] text-[#8E92A8]">
                Click any slot to schedule a task
              </span>
            </div>

            <div className="relative space-y-1.5">
              {HOURS.map((hour) => {
                const hourTasks = scheduledTasksByHour.get(hour) || [];
                const isPast = isToday && currentMinuteOfDay > (hour + 1) * 60;
                const isCurrent = isToday && currentMinuteOfDay >= hour * 60 && currentMinuteOfDay < (hour + 1) * 60;
                const timeString = `${hour.toString().padStart(2, '0')}:00`;

                return (
                  <div
                    key={hour}
                    className={`relative rounded-2xl transition-all border p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-start gap-2.5 ${
                      isCurrent
                        ? 'bg-[#EFEAFF]/50 dark:bg-[#6D4AFF]/15 border-[#6D4AFF]/40 ring-1 ring-[#6D4AFF]/25'
                        : isPast
                        ? 'bg-[#FAF9FE] dark:bg-slate-900/40 border-[#F0ECF9] dark:border-slate-800/80 opacity-80'
                        : 'bg-white dark:bg-[#1B1D2C]/80 border-[#ECE8F6] dark:border-slate-800/80 hover:border-[#CFC9E8] dark:hover:border-slate-700'
                    }`}
                  >
                    {/* Current Minute Line Indicator inside active hour */}
                    {isCurrent && (
                      <div
                        className="absolute left-0 right-0 z-10 pointer-events-none flex items-center"
                        style={{
                          top: `${Math.max(5, Math.min(90, ((currentMinuteOfDay % 60) / 60) * 100))}%`,
                        }}
                      >
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-xs ring-2 ring-white dark:ring-slate-900" />
                        <div className="flex-1 h-0.5 bg-red-500 opacity-80" />
                        <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[9px] font-bold shadow-2xs">
                          NOW
                        </span>
                      </div>
                    )}

                    {/* Time Label Column */}
                    <div className="sm:w-20 shrink-0 flex items-center sm:flex-col sm:items-start justify-between sm:justify-start">
                      <span className={`text-xs font-bold tabular-nums ${
                        isCurrent
                          ? 'text-[#6D4AFF]'
                          : isPast
                          ? 'text-slate-400'
                          : 'text-[#18183A] dark:text-slate-300'
                      }`}>
                        {formatHourLabel(hour)}
                      </span>
                      <span className="text-[10px] text-[#8E92A8]">
                        60m block
                      </span>
                    </div>

                    {/* Task Slots Container */}
                    <div className="flex-1 min-w-0 space-y-2">
                      {hourTasks.length > 0 ? (
                        hourTasks.map((task) => {
                          const category = categoryMap.get(task.categoryId);
                          const isDone = task.status === 'completed';
                          const subtaskTotal = task.subtasks?.length || 0;
                          const subtaskDone = task.subtasks?.filter((s) => s.completed).length || 0;

                          return (
                            <div
                              key={task.id}
                              className={`p-2.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                                isDone
                                  ? 'bg-[#FAF9FE] dark:bg-slate-800/40 border-[#ECE8F6] dark:border-slate-800 opacity-60'
                                  : 'bg-white dark:bg-slate-800 border-[#ECE8F6] dark:border-slate-700 shadow-2xs hover:shadow-xs'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleComplete(task)}
                                  className="shrink-0 text-slate-400 hover:text-emerald-500 transition-colors"
                                >
                                  {isDone ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                  ) : (
                                    <Circle className="w-4 h-4" />
                                  )}
                                </button>

                                <div className="min-w-0">
                                  <p
                                    onClick={() => onEditTask(task)}
                                    className={`text-xs font-semibold cursor-pointer truncate hover:text-[#6D4AFF] transition-colors ${
                                      isDone
                                        ? 'line-through text-slate-400 dark:text-slate-500'
                                        : 'text-[#18183A] dark:text-white'
                                    }`}
                                  >
                                    {task.title}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    {category && (
                                      <span
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium"
                                        style={{
                                          backgroundColor: `${category.color}15`,
                                          color: category.color,
                                        }}
                                      >
                                        {category.name}
                                      </span>
                                    )}
                                    {task.priority === 'high' && (
                                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400">
                                        High
                                      </span>
                                    )}
                                    {subtaskTotal > 0 && (
                                      <span className="text-[10px] text-[#8E92A8]">
                                        {subtaskDone}/{subtaskTotal} subtasks
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => onEditTask(task)}
                                className="p-1 rounded-lg text-slate-400 hover:text-[#6D4AFF] dark:hover:text-slate-200 text-xs font-medium"
                              >
                                Edit
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="flex items-center justify-between py-1.5 px-2.5 rounded-xl bg-[#FAF9FE] dark:bg-slate-800/20 border border-dashed border-[#ECE8F6] dark:border-slate-800">
                          <div className="flex items-center gap-1.5 text-xs text-[#8E92A8]">
                            <Coffee className="w-3.5 h-3.5 text-[#8E92A8]" />
                            <span>Free Time Window</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onQuickAddForHour(selectedDate, timeString)}
                            className="text-[11px] font-semibold text-[#6D4AFF] hover:text-[#5B3CE8] flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add Task</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Drawer: Unscheduled Today Tasks (Columns 9-12) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#1B1D2C] rounded-3xl border border-[#ECE8F6] dark:border-slate-800 allspace-card p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0ECF9] dark:border-slate-800">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#6D4AFF]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#18183A] dark:text-white">
                  Unscheduled ({unscheduledTasks.length})
                </h3>
              </div>
              <span className="text-[11px] text-[#8E92A8]">
                Today's backlog
              </span>
            </div>

            <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-2.5 mb-3 leading-relaxed">
              Assign these tasks to a specific hour block in your timeline to commit your focus.
            </p>

            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {unscheduledTasks.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-[#F7F5FC] dark:bg-slate-800/40 border border-[#ECE8F6] dark:border-slate-800 text-xs text-[#8E92A8] space-y-1">
                  <Check className="w-5 h-5 mx-auto text-emerald-500 mb-1" />
                  <p className="font-semibold text-[#18183A] dark:text-slate-200">All tasks scheduled!</p>
                  <p className="text-[11px]">Every task for today has an assigned time block.</p>
                </div>
              ) : (
                unscheduledTasks.map((task) => {
                  const cat = categoryMap.get(task.categoryId);
                  return (
                    <div
                      key={task.id}
                      className="p-3 rounded-2xl bg-[#FAF9FE] dark:bg-slate-800/60 border border-[#ECE8F6] dark:border-slate-700 hover:border-[#6D4AFF]/40 transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#18183A] dark:text-white truncate">
                            {task.title}
                          </p>
                          {cat && (
                            <span
                              className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-medium"
                              style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                            >
                              {cat.name}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quick Slot Buttons */}
                      <div className="pt-2 border-t border-[#F0ECF9] dark:border-slate-700/60 flex items-center justify-between gap-1">
                        <span className="text-[10px] text-[#8E92A8] font-medium">Slot to:</span>
                        <div className="flex items-center gap-1">
                          {[9, 11, 14, 16, 19].map((slotHour) => (
                            <button
                              key={slotHour}
                              type="button"
                              onClick={() => handleAssignTaskToHour(task, slotHour)}
                              className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-white dark:bg-slate-700 border border-[#ECE8F6] dark:border-slate-600 text-[#18183A] dark:text-slate-200 hover:bg-[#6D4AFF] hover:text-white transition-colors cursor-pointer"
                              title={`Schedule at ${formatHourLabel(slotHour)}`}
                            >
                              {slotHour > 12 ? `${slotHour - 12}p` : `${slotHour}a`}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            className="px-1.5 py-0.5 text-[10px] font-semibold text-[#6D4AFF] hover:underline cursor-pointer"
                          >
                            Custom
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Productivity Tip Box */}
          <div className="p-4 rounded-3xl bg-[#EFEAFF]/70 dark:bg-[#6D4AFF]/15 border border-[#E0D7FF] dark:border-[#6D4AFF]/30 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-[#6D4AFF] dark:text-[#A592FF]">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Time-Blocking Rule</span>
            </div>
            <p className="text-[11px] text-[#6E7187] dark:text-slate-300 leading-relaxed">
              Schedule your most intellectually demanding task in your morning 9:00 AM – 11:00 AM block when cognitive willpower is highest.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

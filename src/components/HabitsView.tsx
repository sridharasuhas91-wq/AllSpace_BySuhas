import React, { useState, useMemo } from 'react';
import {
  Flame,
  Plus,
  Check,
  Trophy,
  Sparkles,
  Zap,
  Activity,
  Droplets,
  BookOpen,
  Heart,
  Moon,
  Trash2,
  Edit2,
  Calendar,
  X,
  TrendingUp,
  Target,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { Habit, HabitCategory } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';
import { soundFx, fireCompletionConfetti } from '../utils/audio';

interface HabitsViewProps {
  habits: Habit[];
  userId: string;
  onSaveHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
}

const CATEGORY_TABS: Array<{ id: string; label: string; icon?: any }> = [
  { id: 'all', label: 'All Habits' },
  { id: 'health', label: 'Health & Fitness' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'learning', label: 'Learning' },
  { id: 'mindfulness', label: 'Mindfulness' },
];

const PRESET_ICONS = ['Activity', 'Droplets', 'Zap', 'BookOpen', 'Sparkles', 'Heart', 'Moon', 'Target'];

export const HabitsView: React.FC<HabitsViewProps> = ({
  habits,
  userId,
  onSaveHabit,
  onDeleteHabit,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>('health');
  const [color, setColor] = useState('#10B981');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'weekly'>('daily');
  const [icon, setIcon] = useState('Activity');

  const todayStr = useMemo(() => formatDateToYYYYMMDD(new Date()), []);

  // Filtered Habits
  const filteredHabits = useMemo(() => {
    if (selectedCategory === 'all') return habits;
    return habits.filter((h) => h.category === selectedCategory);
  }, [habits, selectedCategory]);

  // Global Stats
  const totalStreaksSum = useMemo(() => habits.reduce((acc, h) => acc + h.streak, 0), [habits]);
  const completedTodayCount = useMemo(() => {
    return habits.filter((h) => h.completedDates.includes(todayStr)).length;
  }, [habits, todayStr]);
  const totalHabitsCount = habits.length;
  const todayCompliance = totalHabitsCount > 0 ? Math.round((completedTodayCount / totalHabitsCount) * 100) : 0;

  // Toggle habit completion for a specific date (default: today)
  const handleToggleHabitDay = (habit: Habit, dateStr: string = todayStr) => {
    const isCompleted = habit.completedDates.includes(dateStr);
    let newDates: string[];
    let newStreak = habit.streak;

    if (isCompleted) {
      // Uncheck
      newDates = habit.completedDates.filter((d) => d !== dateStr);
      newStreak = Math.max(0, habit.streak - 1);
    } else {
      // Check
      newDates = [...habit.completedDates, dateStr];
      newStreak = habit.streak + 1;
      soundFx.playComplete();
      fireCompletionConfetti();
    }

    const updatedHabit: Habit = {
      ...habit,
      completedDates: newDates,
      streak: newStreak,
      bestStreak: Math.max(habit.bestStreak, newStreak),
    };

    onSaveHabit(updatedHabit);
  };

  const handleOpenAddModal = () => {
    setHabitToEdit(null);
    setTitle('');
    setDescription('');
    setCategory('health');
    setColor('#10B981');
    setFrequency('daily');
    setIcon('Activity');
    setModalOpen(true);
  };

  const handleOpenEditModal = (h: Habit) => {
    setHabitToEdit(h);
    setTitle(h.title);
    setDescription(h.description || '');
    setCategory(h.category);
    setColor(h.color || '#10B981');
    setFrequency(h.targetFrequency);
    setIcon(h.icon || 'Activity');
    setModalOpen(true);
  };

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newHabit: Habit = {
      id: habitToEdit ? habitToEdit.id : `habit-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      color,
      icon,
      targetFrequency: frequency,
      completedDates: habitToEdit ? habitToEdit.completedDates : [],
      streak: habitToEdit ? habitToEdit.streak : 0,
      bestStreak: habitToEdit ? habitToEdit.bestStreak : 0,
      createdAt: habitToEdit ? habitToEdit.createdAt : new Date().toISOString(),
      userId,
    };

    onSaveHabit(newHabit);
    soundFx.playPop();
    setModalOpen(false);
  };

  // Helper to generate the last 14 days array for the mini-grid
  const last14Days = useMemo(() => {
    const days: string[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(formatDateToYYYYMMDD(d));
    }
    return days;
  }, []);

  const renderIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Droplets': return <Droplets className="w-4 h-4" />;
      case 'Zap': return <Zap className="w-4 h-4" />;
      case 'BookOpen': return <BookOpen className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Heart': return <Heart className="w-4 h-4" />;
      case 'Moon': return <Moon className="w-4 h-4" />;
      case 'Target': return <Target className="w-4 h-4" />;
      case 'Activity':
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Habits & Daily Streaks
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Build compounding consistency through daily micro-habits and streak tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="px-3.5 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {/* Global Streak Stats Banner - Compact */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium truncate">Total Streak Days</p>
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              {totalStreaksSum} <span className="text-[10px] text-orange-500 font-bold hidden sm:inline">Active</span>
            </p>
          </div>
        </div>

        <div className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium truncate">Today's Check-ins</p>
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              {completedTodayCount} / {totalHabitsCount}{' '}
              <span className="text-[10px] text-emerald-600 font-bold hidden sm:inline">({todayCompliance}%)</span>
            </p>
          </div>
        </div>

        <div className="p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium truncate">Best Streak</p>
            <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              {Math.max(0, ...habits.map((h) => h.bestStreak))} <span className="text-[10px] text-purple-500 font-bold hidden sm:inline">Days</span>
            </p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedCategory(tab.id)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === tab.id
                ? 'bg-[#3D75DE] text-white shadow-2xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Habits Grid - Compact half-size cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filteredHabits.map((habit) => {
          const isDoneToday = habit.completedDates.includes(todayStr);

          return (
            <div
              key={habit.id}
              className={`p-3 rounded-xl bg-white dark:bg-slate-900 border transition-all shadow-2xs space-y-2.5 flex flex-col justify-between ${
                isDoneToday
                  ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/15 dark:bg-emerald-950/10'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              {/* Card Top: Icon, Title, Streak Flame, Actions */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 shadow-2xs"
                      style={{
                        backgroundColor: `${habit.color || '#10B981'}20`,
                        color: habit.color || '#10B981',
                      }}
                    >
                      {renderIcon(habit.icon)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {habit.title}
                      </h3>
                      {habit.description && (
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                          {habit.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Streak Badge */}
                  <div className="flex items-center gap-1 shrink-0 px-1.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-900/60 text-orange-600 dark:text-orange-400 font-bold text-[10px]">
                    <Flame className="w-3 h-3 fill-current" />
                    <span>{habit.streak}d</span>
                  </div>
                </div>

                {/* 14-Day Consistency Visualizer Mini-Strip */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                    <span>14d History</span>
                    <span>Best: {habit.bestStreak}d</span>
                  </div>
                  <div className="grid grid-cols-14 gap-0.5">
                    {last14Days.map((dayDate) => {
                      const isDayDone = habit.completedDates.includes(dayDate);
                      const isTodayItem = dayDate === todayStr;

                      return (
                        <button
                          key={dayDate}
                          type="button"
                          onClick={() => handleToggleHabitDay(habit, dayDate)}
                          title={`${dayDate}${isDayDone ? ' (Completed)' : ' (Not logged)'}`}
                          className={`h-3.5 rounded-[2px] transition-all ${
                            isDayDone
                              ? 'bg-emerald-500 text-white flex items-center justify-center'
                              : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                          } ${isTodayItem ? 'ring-1 ring-[#3D75DE]' : ''}`}
                        >
                          {isDayDone && <Check className="w-2 h-2 stroke-[3]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Card Footer: Today 1-Click Toggle Button & Edit */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => handleToggleHabitDay(habit, todayStr)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                    isDoneToday
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-[#3D75DE] hover:text-white text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span className="text-[11px]">{isDoneToday ? 'Done Today' : 'Check-in'}</span>
                </button>

                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(habit)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                    title="Edit habit"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all"
                    title="Delete habit"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredHabits.length === 0 && (
        <div className="p-10 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <Flame className="w-8 h-8 text-orange-500 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            No habits in this category yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Create small, high-leverage micro-habits to build lasting daily momentum.
          </p>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-xl bg-[#3D75DE] text-white text-xs font-semibold shadow-2xs"
          >
            + Create First Habit
          </button>
        </div>
      )}

      {/* Habit Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {habitToEdit ? 'Edit Habit' : 'Create New Habit'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Habit Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 10m Morning Meditation or 2L Water"
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Boost focus and lower afternoon fatigue"
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as HabitCategory)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="health">Health & Fitness</option>
                    <option value="productivity">Productivity</option>
                    <option value="learning">Learning</option>
                    <option value="mindfulness">Mindfulness</option>
                    <option value="finance">Finance</option>
                    <option value="lifestyle">Lifestyle</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Frequency
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="daily">Everyday (7 days)</option>
                    <option value="weekdays">Weekdays (Mon-Fri)</option>
                    <option value="weekly">Weekly Target</option>
                  </select>
                </div>
              </div>

              {/* Icon Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Icon
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_ICONS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      className={`p-2 rounded-xl border text-xs transition-all ${
                        icon === ic
                          ? 'bg-[#3D75DE] text-white border-[#3D75DE] scale-105'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {renderIcon(ic)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {['#10B981', '#3D75DE', '#8B5CF6', '#F59E0B', '#EC4899', '#EF4444'].map((clr) => (
                    <button
                      key={clr}
                      type="button"
                      onClick={() => setColor(clr)}
                      style={{ backgroundColor: clr }}
                      className={`w-6 h-6 rounded-full transition-all ${
                        color === clr ? 'ring-2 ring-slate-900 dark:ring-white scale-110' : 'opacity-70'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-semibold shadow-2xs"
                >
                  {habitToEdit ? 'Save Changes' : 'Create Habit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

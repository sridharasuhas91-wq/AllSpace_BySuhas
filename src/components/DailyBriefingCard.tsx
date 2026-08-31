import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Flame,
  ArrowRight,
  Clock,
  CheckCircle2,
  RefreshCw,
  Zap,
  Target,
  AlertCircle,
  TrendingUp,
  Brain,
  Sun,
  Moon,
  Coffee,
} from 'lucide-react';
import { Category, Habit, Task, UserProfile } from '../types';
import { formatDateToYYYYMMDD } from '../utils/naturalInput';
import { soundFx } from '../utils/audio';

interface DailyBriefingCardProps {
  tasks: Task[];
  categories: Category[];
  habits?: Habit[];
  profile: UserProfile;
  onNavigateToView: (view: any) => void;
  onOpenQuickVoiceNote?: () => void;
  onOpenTimeBlocking?: () => void;
}

export const DailyBriefingCard: React.FC<DailyBriefingCardProps> = ({
  tasks,
  categories,
  habits = [],
  profile,
  onNavigateToView,
  onOpenQuickVoiceNote,
  onOpenTimeBlocking,
}) => {
  const [briefingText, setBriefingText] = useState<string>('');
  const [recommendation, setRecommendation] = useState<{ taskTitle?: string; reason: string }>({
    reason: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const todayStr = useMemo(() => formatDateToYYYYMMDD(new Date()), []);

  // Today's tasks analysis
  const todayTasks = useMemo(() => tasks.filter((t) => t.dueDate === todayStr), [tasks, todayStr]);
  const overdueTasks = useMemo(() => {
    return tasks.filter((t) => t.dueDate && t.dueDate < todayStr && t.status !== 'completed');
  }, [tasks, todayStr]);
  const highPriorityToday = useMemo(() => {
    return todayTasks.filter((t) => (t.priority === 'high' || t.priority === 'urgent') && t.status !== 'completed');
  }, [todayTasks]);
  const completedToday = useMemo(() => {
    return todayTasks.filter((t) => t.status === 'completed');
  }, [todayTasks]);

  // Greeting determination
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    const firstName = profile.name.split(' ')[0] || 'there';
    if (hour < 12) return { text: `Good morning, ${firstName}`, icon: <Sun className="w-4 h-4 text-amber-500" /> };
    if (hour < 18) return { text: `Good afternoon, ${firstName}`, icon: <Sun className="w-4 h-4 text-amber-600" /> };
    return { text: `Good evening, ${firstName}`, icon: <Moon className="w-4 h-4 text-indigo-400" /> };
  }, [profile.name]);

  // Generate Smart Briefing (Local smart synthesis + optional server AI)
  const generateBriefing = async () => {
    setIsLoading(true);

    const highPriorityCount = highPriorityToday.length;
    const overdueCount = overdueTasks.length;
    const topTask = highPriorityToday[0] || todayTasks.find((t) => t.status !== 'completed');

    try {
      // Attempt backend AI briefing
      const res = await fetch('/api/ai-coach-briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: profile.name,
          todayTaskCount: todayTasks.length,
          highPriorityCount,
          overdueCount,
          completedCount: completedToday.length,
          topTaskTitle: topTask?.title,
          topTaskDueTime: topTask?.dueTime,
          habitCount: habits.length,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.briefing) {
          setBriefingText(data.briefing);
          setRecommendation({
            taskTitle: topTask?.title,
            reason: data.recommendation || `Target your high-priority items first during your morning focus window.`,
          });
          setIsLoading(false);
          return;
        }
      }
    } catch (e) {
      // Fall through to local intelligent synthesizer
    }

    // Local deterministic synthesis fallback
    let summary = '';
    let recReason = '';

    if (todayTasks.length === 0) {
      summary = `You have no tasks scheduled for today. It's a great opportunity for proactive planning, habit building, or deep strategic review.`;
      recReason = 'Capture new ideas or review upcoming deadlines in the calendar.';
    } else if (highPriorityCount > 0) {
      summary = `You have ${todayTasks.length} task${todayTasks.length > 1 ? 's' : ''} on deck today, including ${highPriorityCount} high-priority item${highPriorityCount > 1 ? 's' : ''}.${overdueCount > 0 ? ` Note: ${overdueCount} item${overdueCount > 1 ? 's are' : ' is'} overdue.` : ''}`;
      if (topTask) {
        recReason = `We recommend starting with "${topTask.title}"${topTask.dueTime ? ` before your ${topTask.dueTime} time block` : ' during your peak cognitive morning window'}.`;
      } else {
        recReason = 'Tackle your urgent deadlines before noon to build positive momentum.';
      }
    } else {
      summary = `You have ${todayTasks.length} scheduled task${todayTasks.length > 1 ? 's' : ''} today with balanced priority.`;
      recReason = 'Maintain steady pace and check off quick items early.';
    }

    setBriefingText(summary);
    setRecommendation({
      taskTitle: topTask?.title,
      reason: recReason,
    });
    setIsLoading(false);
  };

  useEffect(() => {
    generateBriefing();
  }, [todayTasks.length, overdueTasks.length, highPriorityToday.length]);

  if (isDismissed) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-6 shadow-xl border border-slate-800 animate-in fade-in duration-300">
      {/* Decorative subtle background elements */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-44 h-44 rounded-full bg-[#3D75DE]/15 blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-10 w-36 h-36 rounded-full bg-purple-500/10 blur-2xl pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 flex items-start sm:items-center justify-between gap-2.5 pb-3 border-b border-white/10">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/10 backdrop-blur-md text-amber-300 flex items-center justify-center border border-white/15 shrink-0 mt-0.5 sm:mt-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
                Daily Morning Briefing
              </span>
              <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-[#3D75DE]/40 text-blue-200 border border-blue-400/30">
                AI Coach
              </span>
            </div>
            <h2 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 mt-0.5 truncate">
              {greeting.icon}
              <span className="truncate">{greeting.text}</span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={generateBriefing}
            disabled={isLoading}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all disabled:opacity-50"
            title="Regenerate AI Briefing"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="px-2 py-1 text-[10px] sm:text-[11px] font-medium text-slate-400 hover:text-slate-200 rounded-lg hover:bg-white/5"
          >
            Dismiss
          </button>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="relative z-10 my-4 space-y-3">
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
          {briefingText || 'Synthesizing your daily briefing and task schedule...'}
        </p>

        {recommendation.reason && (
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <Target className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                AI Strategic Recommendation
              </p>
              <p className="text-xs text-slate-100 mt-0.5 leading-normal">
                {recommendation.reason}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Action Shortcuts Bar */}
      <div className="relative z-10 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{completedToday.length}/{todayTasks.length} Done</span>
          </div>
          {overdueTasks.length > 0 && (
            <div className="flex items-center gap-1 text-amber-300 font-semibold">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{overdueTasks.length} Overdue</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onOpenTimeBlocking && (
            <button
              type="button"
              onClick={onOpenTimeBlocking}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Clock className="w-3.5 h-3.5 text-blue-300" />
              <span>Day Planner Timeline</span>
            </button>
          )}

          {onOpenQuickVoiceNote && (
            <button
              type="button"
              onClick={onOpenQuickVoiceNote}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#3D75DE] to-indigo-600 hover:from-[#3264c2] hover:to-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Voice Note</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

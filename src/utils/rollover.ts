import { Task } from '../types';
import { formatDateToYYYYMMDD } from './naturalInput';

/**
 * Calculates rollover stats and updates tasks that were scheduled for a past date
 * and remain incomplete, rolling them over to today while preserving original date.
 */
export function applySmartRollover(tasks: Task[]): { updatedTasks: Task[]; rolledCount: number } {
  const todayStr = formatDateToYYYYMMDD(new Date());
  let rolledCount = 0;

  const updatedTasks = tasks.map(task => {
    // Only incomplete tasks due before today are rolled over
    if (task.status === 'pending' && task.dueDate < todayStr) {
      rolledCount++;
      const originalDate = task.originalDueDate || task.dueDate;
      
      // Calculate how many days rolled over
      const originalTime = new Date(originalDate).getTime();
      const todayTime = new Date(todayStr).getTime();
      const diffDays = Math.max(1, Math.round((todayTime - originalTime) / (1000 * 60 * 60 * 24)));

      return {
        ...task,
        dueDate: todayStr,
        isRolledOver: true,
        originalDueDate: originalDate,
        rolloverCount: Math.max(task.rolloverCount + 1, diffDays),
      };
    }
    return task;
  });

  return { updatedTasks, rolledCount };
}

/**
 * Format rollover label e.g., "Rolled Over (from Aug 25)" or "Rolled Over 2d"
 */
export function getRolloverDisplayInfo(task: Task): { label: string; details: string } | null {
  if (!task.isRolledOver) return null;

  const orig = task.originalDueDate;
  let formattedOrig = orig || 'past';
  if (orig) {
    try {
      const d = new Date(orig + 'T00:00:00');
      formattedOrig = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      formattedOrig = orig;
    }
  }

  const days = task.rolloverCount || 1;
  const dayText = days === 1 ? '1 day' : `${days} days`;

  return {
    label: 'Rolled Over',
    details: `Rolled over from ${formattedOrig} (${dayText})`,
  };
}

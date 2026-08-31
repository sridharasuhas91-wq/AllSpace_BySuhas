import { Task } from '../types';
import { soundFx } from './audio';
import { formatDateToYYYYMMDD } from './naturalInput';

export interface ActiveAlert {
  id: string;
  taskTitle: string;
  timeStr: string;
  taskId: string;
  timestamp: number;
}

export class NotificationService {
  private static permissionAsked = false;

  public static async requestPermission(): Promise<NotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }

    try {
      this.permissionAsked = true;
      const permission = await Notification.requestPermission();
      // Also unlock audio context on user gesture
      soundFx.unlockAudioContext();
      return permission;
    } catch {
      return 'denied';
    }
  }

  public static getPermissionStatus(): NotificationPermission {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    return Notification.permission;
  }

  public static async sendNotification(title: string, options?: NotificationOptions) {
    // 1. Play sound and vibration immediately for mobile & desktop
    soundFx.triggerVibration([300, 100, 300, 100, 450]);

    if (typeof window === 'undefined' || !('Notification' in window)) return;

    if (Notification.permission === 'granted') {
      try {
        // Try ServiceWorker notification first for Android/Mobile PWA
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          const registration = await navigator.serviceWorker.ready;
          if (registration && 'showNotification' in registration) {
            await (registration as any).showNotification(title, {
              icon: '/icon.svg',
              badge: '/icon.svg',
              vibrate: [300, 100, 300, 100, 450],
              ...options,
            });
            return;
          }
        }

        // Standard desktop/browser Notification fallback
        new Notification(title, {
          icon: '/icon.svg',
          badge: '/icon.svg',
          ...options,
        });
      } catch (err) {
        console.warn('Native notification suppressed by browser environment:', err);
      }
    }
  }

  /**
   * Checks tasks for due reminders and returns new alerts
   */
  public static checkDueReminders(
    tasks: Task[],
    soundEnabled: boolean,
    alreadyTriggeredReminderIds: Set<string>
  ): { alerts: ActiveAlert[]; newlyTriggered: string[] } {
    const now = new Date();
    const todayStr = formatDateToYYYYMMDD(now);
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTotalMinutes = currentHours * 60 + currentMinutes;
    const currentTimeStr = `${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`;

    const alerts: ActiveAlert[] = [];
    const newlyTriggered: string[] = [];

    const parseTimeToMinutes = (tStr?: string): number | null => {
      if (!tStr) return null;
      const parts = tStr.split(':');
      if (parts.length < 2) return null;
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (isNaN(h) || isNaN(m)) return null;
      return h * 60 + m;
    };

    tasks.forEach((task) => {
      if (task.status !== 'pending' || task.dueDate !== todayStr) return;

      // 1. Check specific reminders configured on the task
      if (task.reminders && task.reminders.length > 0) {
        task.reminders.forEach((reminder) => {
          const reminderKey = `${task.id}-${reminder.id}-${todayStr}-${reminder.time}`;
          if (alreadyTriggeredReminderIds.has(reminderKey)) return;

          const remMinutes = parseTimeToMinutes(reminder.time);
          if (remMinutes === null) return;

          // Trigger if the clock is at or within 10 minutes of the scheduled reminder time
          if (currentTotalMinutes >= remMinutes && currentTotalMinutes <= remMinutes + 10) {
            alreadyTriggeredReminderIds.add(reminderKey);
            newlyTriggered.push(reminderKey);

            alerts.push({
              id: reminderKey,
              taskId: task.id,
              taskTitle: task.title,
              timeStr: reminder.time,
              timestamp: Date.now(),
            });

            this.sendNotification(`Reminder: ${task.title}`, {
              body: `Scheduled for ${reminder.time}${task.dueTime ? ` (Due: ${task.dueTime})` : ''}`,
              tag: reminderKey,
            });

            soundFx.playTaskReminderAlarm(soundEnabled);
          }
        });
      }

      // 2. Check task dueTime directly if no specific reminder or if dueTime is reached
      if (task.dueTime) {
        const taskKey = `${task.id}-due-${todayStr}-${task.dueTime}`;
        if (!alreadyTriggeredReminderIds.has(taskKey)) {
          const dueMinutes = parseTimeToMinutes(task.dueTime);
          if (dueMinutes !== null) {
            if (currentTotalMinutes >= dueMinutes && currentTotalMinutes <= dueMinutes + 10) {
              alreadyTriggeredReminderIds.add(taskKey);
              newlyTriggered.push(taskKey);

              alerts.push({
                id: taskKey,
                taskId: task.id,
                taskTitle: task.title,
                timeStr: task.dueTime,
                timestamp: Date.now(),
              });

              this.sendNotification(`Task Due: ${task.title}`, {
                body: `Scheduled time reached (${task.dueTime})`,
                tag: taskKey,
              });

              soundFx.playTaskReminderAlarm(soundEnabled);
            }
          }
        }
      }

      // 3. Recurring hourly window checks (e.g. every 1 hour between 9 AM and 6 PM)
      if (
        task.recurring?.type === 'hourly_window' &&
        task.recurring.windowStart &&
        task.recurring.windowEnd
      ) {
        const start = task.recurring.windowStart;
        const end = task.recurring.windowEnd;
        const interval = task.recurring.intervalHours || 1;

        if (currentTimeStr >= start && currentTimeStr <= end) {
          const curMinute = now.getMinutes();
          const curHour = now.getHours();
          const startHour = parseInt(start.split(':')[0], 10);

          if (curMinute === 0 && (curHour - startHour) % interval === 0) {
            const recurringKey = `${task.id}-hourly-${todayStr}-${currentTimeStr}`;
            if (!alreadyTriggeredReminderIds.has(recurringKey)) {
              alreadyTriggeredReminderIds.add(recurringKey);
              newlyTriggered.push(recurringKey);

              alerts.push({
                id: recurringKey,
                taskId: task.id,
                taskTitle: task.title,
                timeStr: currentTimeStr,
                timestamp: Date.now(),
              });

              this.sendNotification(`Recurring Task: ${task.title}`, {
                body: `Hourly reminder for ${task.title}`,
                tag: recurringKey,
              });

              soundFx.playTaskReminderAlarm(soundEnabled);
            }
          }
        }
      }
    });

    return { alerts, newlyTriggered };
  }
}

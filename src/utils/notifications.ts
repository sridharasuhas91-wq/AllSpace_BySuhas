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

  public static sendNotification(title: string, options?: NotificationOptions) {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, {
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          ...options,
        });
      } catch {
        // Fallback for iframe sandboxing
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
    const currentHours = String(now.getHours()).padStart(2, '0');
    const currentMinutes = String(now.getMinutes()).padStart(2, '0');
    const currentTimeStr = `${currentHours}:${currentMinutes}`;

    const alerts: ActiveAlert[] = [];
    const newlyTriggered: string[] = [];

    tasks.forEach(task => {
      if (task.status !== 'pending' || task.dueDate !== todayStr) return;

      // 1. Check specific reminders
      task.reminders?.forEach(reminder => {
        const reminderKey = `${task.id}-${reminder.id}-${todayStr}-${reminder.time}`;
        if (alreadyTriggeredReminderIds.has(reminderKey)) return;

        if (reminder.time === currentTimeStr) {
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
            body: `Scheduled for ${task.dueTime || reminder.time}`,
            tag: reminderKey,
          });

          soundFx.playNotificationBeep(soundEnabled);
        }
      });

      // 2. Check task dueTime directly if no specific reminder
      if (task.dueTime === currentTimeStr && (!task.reminders || task.reminders.length === 0)) {
        const taskKey = `${task.id}-due-${todayStr}-${task.dueTime}`;
        if (!alreadyTriggeredReminderIds.has(taskKey)) {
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
            body: `Due at ${task.dueTime}`,
            tag: taskKey,
          });

          soundFx.playNotificationBeep(soundEnabled);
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
          // If on the hour mark matching interval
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

              soundFx.playNotificationBeep(soundEnabled);
            }
          }
        }
      }
    });

    return { alerts, newlyTriggered };
  }
}

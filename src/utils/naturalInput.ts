import { Priority, RecurringConfig } from '../types';

export interface ParsedTaskInput {
  title: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: Priority;
  categoryName?: string;
  recurring?: RecurringConfig;
}

export function formatDateToYYYYMMDD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseNaturalTaskInput(
  rawInput: string,
  availableCategories: { id: string; name: string }[] = []
): ParsedTaskInput {
  let text = rawInput.trim();
  const now = new Date();
  let targetDate = new Date(now);
  let hasExplicitDate = false;
  let parsedTime: string | undefined = undefined;
  let parsedPriority: Priority = 'medium';
  let matchedCategoryName: string | undefined = undefined;
  let parsedRecurring: RecurringConfig | undefined = undefined;

  // 1. Check for Category tag (#tag or name)
  const hashTagMatch = text.match(/#(\w+)/i);
  if (hashTagMatch) {
    const tagName = hashTagMatch[1].toLowerCase();
    const found = availableCategories.find(c => c.name.toLowerCase() === tagName);
    if (found) {
      matchedCategoryName = found.name;
    }
    text = text.replace(hashTagMatch[0], '').trim();
  }

  // 2. Priority check
  if (/(?:!high|p1|priority:?\s*high|high\s+priority|urgent)/i.test(text)) {
    parsedPriority = 'high';
    text = text.replace(/(?:!high|p1|priority:?\s*high|high\s+priority|urgent)/i, '').trim();
  } else if (/(?:!low|p3|priority:?\s*low|low\s+priority)/i.test(text)) {
    parsedPriority = 'low';
    text = text.replace(/(?:!low|p3|priority:?\s*low|low\s+priority)/i, '').trim();
  } else if (/(?:!med|!medium|p2|priority:?\s*med(?:ium)?|medium\s+priority)/i.test(text)) {
    parsedPriority = 'medium';
    text = text.replace(/(?:!med|!medium|p2|priority:?\s*med(?:ium)?|medium\s+priority)/i, '').trim();
  }

  // 3. Recurring: "every 1 hour between 9 AM and 6 PM" or "every 2 hours 9am-6pm"
  const hourlyWindowRegex = /every\s+(\d+)\s*(?:hour|hours|hr|hrs)?\s*(?:between|from)?\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*(?:to|and|-)\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i;
  const hourlyMatch = text.match(hourlyWindowRegex);
  if (hourlyMatch) {
    const interval = parseInt(hourlyMatch[1], 10) || 1;
    const startStr = parseTimeString(hourlyMatch[2]) || '09:00';
    const endStr = parseTimeString(hourlyMatch[3]) || '18:00';

    parsedRecurring = {
      type: 'hourly_window',
      intervalHours: interval,
      windowStart: startStr,
      windowEnd: endStr,
    };
    text = text.replace(hourlyMatch[0], '').trim();
  } else if (/every\s+day|daily/i.test(text)) {
    parsedRecurring = { type: 'daily' };
    text = text.replace(/every\s+day|daily/i, '').trim();
  } else if (/every\s+weekday|weekdays/i.test(text)) {
    parsedRecurring = { type: 'weekdays' };
    text = text.replace(/every\s+weekday|weekdays/i, '').trim();
  } else if (/every\s+week|weekly/i.test(text)) {
    parsedRecurring = { type: 'weekly' };
    text = text.replace(/every\s+week|weekly/i, '').trim();
  } else if (/every\s+month|monthly/i.test(text)) {
    parsedRecurring = { type: 'monthly' };
    text = text.replace(/every\s+month|monthly/i, '').trim();
  }

  // 4. Date patterns
  // Tomorrow
  if (/\b(?:tomorrow|tmrw)\b/i.test(text)) {
    targetDate.setDate(now.getDate() + 1);
    hasExplicitDate = true;
    text = text.replace(/\b(?:tomorrow|tmrw)\b/i, '').trim();
  } else if (/\btoday\b/i.test(text)) {
    hasExplicitDate = true;
    text = text.replace(/\btoday\b/i, '').trim();
  } else if (/\btonight\b/i.test(text)) {
    hasExplicitDate = true;
    parsedTime = '20:00';
    text = text.replace(/\btonight\b/i, '').trim();
  }

  // Next [Day of week] e.g. "next monday", "next fri"
  const nextDayRegex = /\bnext\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat)\b/i;
  const nextDayMatch = text.match(nextDayRegex);
  if (nextDayMatch) {
    const dayName = nextDayMatch[1].toLowerCase();
    const dayMap: Record<string, number> = {
      sun: 0, sunday: 0,
      mon: 1, monday: 1,
      tue: 2, tuesday: 2,
      wed: 3, wednesday: 3,
      thu: 4, thursday: 4,
      fri: 5, friday: 5,
      sat: 6, saturday: 6,
    };
    const targetDay = dayMap[dayName];
    if (targetDay !== undefined) {
      const currentDay = now.getDay();
      let diff = targetDay - currentDay;
      if (diff <= 0) diff += 7;
      targetDate.setDate(now.getDate() + diff + 7); // "next" means next week
      hasExplicitDate = true;
    }
    text = text.replace(nextDayMatch[0], '').trim();
  }

  // This / on [Day of week] e.g. "on friday", "this sunday"
  const onDayRegex = /\b(?:on|this)\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|wed|thu|fri|sat)\b/i;
  const onDayMatch = text.match(onDayRegex);
  if (onDayMatch) {
    const dayName = onDayMatch[1].toLowerCase();
    const dayMap: Record<string, number> = {
      sun: 0, sunday: 0,
      mon: 1, monday: 1,
      tue: 2, tuesday: 2,
      wed: 3, wednesday: 3,
      thu: 4, thursday: 4,
      fri: 5, friday: 5,
      sat: 6, saturday: 6,
    };
    const targetDay = dayMap[dayName];
    if (targetDay !== undefined) {
      const currentDay = now.getDay();
      let diff = targetDay - currentDay;
      if (diff <= 0) diff += 7;
      targetDate.setDate(now.getDate() + diff);
      hasExplicitDate = true;
    }
    text = text.replace(onDayMatch[0], '').trim();
  }

  // 5. Time extraction: e.g. "3 PM", "3:30pm", "at 11:00 am", "14:30"
  if (!parsedTime) {
    const timeRegex = /\b(?:at\s+)?(\d{1,2}(?::\d{2})?\s*(?:am|pm)|\d{1,2}:\d{2})\b/i;
    const timeMatch = text.match(timeRegex);
    if (timeMatch) {
      const t = parseTimeString(timeMatch[1]);
      if (t) {
        parsedTime = t;
        text = text.replace(timeMatch[0], '').trim();
      }
    }
  }

  // Clean trailing punctuation or connector words
  text = text.replace(/^(?:to|for|at|on|by)\s+/i, '');
  text = text.replace(/\s+(?:at|on|by)$/i, '');
  text = text.replace(/\s{2,}/g, ' ').trim();

  // If title ends up empty, fallback to raw input
  const title = text || rawInput;

  return {
    title,
    dueDate: formatDateToYYYYMMDD(targetDate),
    dueTime: parsedTime,
    priority: parsedPriority,
    categoryName: matchedCategoryName,
    recurring: parsedRecurring,
  };
}

export function parseTimeString(timeStr: string): string | null {
  const clean = timeStr.trim().toLowerCase();
  
  // Format: 15:30
  if (/^\d{1,2}:\d{2}$/.test(clean)) {
    const [h, m] = clean.split(':').map(n => parseInt(n, 10));
    if (h >= 0 && h < 24 && m >= 0 && m < 60) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  // Format: 3pm, 3:30 pm, 11am
  const match = clean.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/);
  if (match) {
    let hours = parseInt(match[1], 10);
    const minutes = match[2] ? parseInt(match[2], 10) : 0;
    const modifier = match[3];

    if (modifier === 'pm' && hours < 12) hours += 12;
    if (modifier === 'am' && hours === 12) hours = 0;

    if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
      return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }
  }

  // Plain number like "3"
  const num = parseInt(clean, 10);
  if (!isNaN(num) && num >= 1 && num <= 12) {
    // If during business hours or afternoon
    const hour = num < 8 ? num + 12 : num;
    return `${String(hour).padStart(2, '0')}:00`;
  }

  return null;
}

export function formatDisplayTime(timeStr?: string, timeFormat: '12h' | '24h' = '12h'): string {
  if (!timeStr) return '';
  const clean = timeStr.trim();
  const parts拼 = clean.split(':');
  if (parts拼.length < 2) return timeStr;

  const hours = parseInt(parts拼[0], 10);
  const minutes = parseInt(parts拼[1], 10);
  if (isNaN(hours) || isNaN(minutes)) return timeStr;

  const minFormatted = String(minutes).padStart(2, '0');

  if (timeFormat === '24h') {
    return `${String(hours).padStart(2, '0')}:${minFormatted}`;
  }

  // 12-hour format
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHours}:${minFormatted} ${ampm}`;
}

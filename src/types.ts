export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'completed';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  isDefault?: boolean;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskReminder {
  id: string;
  time: string; // "09:00" or ISO string or offset
  type: 'specific_time' | 'before_due';
  minutesBefore?: number;
  triggered?: boolean;
}

export type RecurringType = 'none' | 'daily' | 'hourly_window' | 'weekdays' | 'weekly' | 'monthly' | 'custom';

export interface RecurringConfig {
  type: RecurringType;
  intervalHours?: number; // e.g. every 1 hour
  windowStart?: string; // e.g. "09:00"
  windowEnd?: string; // e.g. "18:00"
  daysOfWeek?: number[]; // [0, 1, 2, 3, 4, 5, 6] (0 = Sunday)
  intervalDays?: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  status: TaskStatus;
  priority: Priority;
  categoryId: string;
  createdAt: string; // ISO
  completedAt?: string; // ISO
  originalDueDate?: string; // Original due date before rollover
  rolloverCount: number; // 0 if never rolled over
  isRolledOver: boolean;
  recurring?: RecurringConfig;
  reminders: TaskReminder[];
  subtasks: SubTask[];
  userId: string;
}

export type DocumentType = 'aadhaar' | 'driving_license' | 'pan' | 'passport' | 'other';

export interface DocumentItem {
  id: string;
  type: DocumentType;
  customTitle?: string;
  docNumber: string;
  holderName: string;
  issueDate?: string;
  expiryDate?: string;
  notes?: string;
  fileData?: string; // Base64 / data URL
  fileName?: string;
  fileType?: string;
  updatedAt: string;
  isMasked?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  residentialAddress: string;
  officeAddress: string;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  timeZone?: string;
  documents: DocumentItem[];
  createdAt: string;
}

export type ActiveView = 
  | 'dashboard'
  | 'today'
  | 'upcoming'
  | 'overdue'
  | 'completed'
  | 'calendar'
  | 'categories'
  | 'vault'
  | 'profile';

export interface FilterOptions {
  search: string;
  status: 'all' | 'pending' | 'completed' | 'rolled_over';
  priority: 'all' | Priority;
  categoryId: string; // 'all' or specific id
  sortBy: 'dueDate' | 'priority' | 'title' | 'createdAt';
  sortOrder: 'asc' | 'desc';
}

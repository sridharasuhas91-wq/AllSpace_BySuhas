import { Category, DocumentItem, Task, UserProfile } from '../types';
import { formatDateToYYYYMMDD } from './naturalInput';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-work', name: 'Work', color: '#3D75DE', icon: 'Briefcase', isDefault: true },
  { id: 'cat-personal', name: 'Personal', color: '#10B981', icon: 'User', isDefault: true },
  { id: 'cat-urgent', name: 'Urgent', color: '#EF4444', icon: 'Flame', isDefault: true },
  { id: 'cat-health', name: 'Health & Fitness', color: '#F59E0B', icon: 'Heart', isDefault: true },
  { id: 'cat-finance', name: 'Finance & Bills', color: '#8B5CF6', icon: 'CreditCard', isDefault: true },
  { id: 'cat-study', name: 'Study & Reading', color: '#EC4899', icon: 'BookOpen', isDefault: true },
];

export const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-aadhaar',
    type: 'aadhaar',
    customTitle: 'Aadhaar Card',
    docNumber: 'XXXX-XXXX-8924',
    holderName: 'Suhas Sridhara',
    notes: 'Primary National ID with biometric link',
    updatedAt: new Date().toISOString(),
    isMasked: true,
  },
  {
    id: 'doc-pan',
    type: 'pan',
    customTitle: 'PAN Card',
    docNumber: 'ABCDE1234F',
    holderName: 'Suhas Sridhara',
    notes: 'Income Tax Department Tax Identification Number',
    updatedAt: new Date().toISOString(),
    isMasked: true,
  },
  {
    id: 'doc-license',
    type: 'driving_license',
    customTitle: 'Driving License',
    docNumber: 'KA-04-20210009823',
    holderName: 'Suhas Sridhara',
    expiryDate: '2036-04-15',
    notes: 'LMV & MCWG endorsement',
    updatedAt: new Date().toISOString(),
    isMasked: false,
  },
  {
    id: 'doc-passport',
    type: 'passport',
    customTitle: 'Passport',
    docNumber: 'Z8942109',
    holderName: 'Suhas Sridhara',
    expiryDate: '2032-11-20',
    notes: 'Regular 36-page Indian Passport',
    updatedAt: new Date().toISOString(),
    isMasked: true,
  },
];

export function getInitialProfiles(): UserProfile[] {
  return [
    {
      id: 'profile-suhas',
      name: 'Suhas Sridhara',
      email: 'sridharasuhas91@gmail.com',
      phone: '+91 98450 12345',
      residentialAddress: '#42, Palm Meadows, Whitefield, Bengaluru, Karnataka 560066',
      officeAddress: 'Tech Park Tower B, Outer Ring Road, Bellandur, Bengaluru 560103',
      theme: 'light',
      soundEnabled: true,
      notificationsEnabled: true,
      documents: INITIAL_DOCUMENTS,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'profile-work',
      name: 'Work Workspace',
      email: 'suhas.s@enterprise.io',
      phone: '+91 80 4455 6677',
      residentialAddress: 'Remote / Home Office',
      officeAddress: 'Global Technology Hub, Floor 14, Silicon City',
      theme: 'dark',
      soundEnabled: true,
      notificationsEnabled: true,
      documents: [],
      createdAt: new Date().toISOString(),
    },
  ];
}

export function getInitialTasks(userId: string): Task[] {
  const today = new Date();
  const todayStr = formatDateToYYYYMMDD(today);
  
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = formatDateToYYYYMMDD(yesterday);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStr = formatDateToYYYYMMDD(tomorrow);

  return [
    {
      id: 'task-1',
      title: 'Quarterly Roadmap Strategy Review',
      description: 'Prepare executive slides and metrics breakdown for Q3 kickoff.',
      dueDate: todayStr,
      dueTime: '15:00',
      status: 'pending',
      priority: 'high',
      categoryId: 'cat-work',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      rolloverCount: 0,
      isRolledOver: false,
      reminders: [
        { id: 'rem-1', time: '14:30', type: 'specific_time' },
        { id: 'rem-2', time: '14:55', type: 'specific_time' },
      ],
      subtasks: [
        { id: 'st-1', title: 'Review sprint deliverables', completed: true },
        { id: 'st-2', title: 'Export analytics chart', completed: false },
        { id: 'st-3', title: 'Send calendar invite', completed: true },
      ],
      userId,
    },
    {
      id: 'task-2',
      title: 'Submit Tax Assessment & Invoices',
      description: 'Original deadline was yesterday. Incomplete task automatically rolled over.',
      dueDate: todayStr,
      dueTime: '11:00',
      status: 'pending',
      priority: 'high',
      categoryId: 'cat-finance',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      originalDueDate: yesterdayStr,
      rolloverCount: 1,
      isRolledOver: true,
      reminders: [{ id: 'rem-3', time: '10:45', type: 'specific_time' }],
      subtasks: [
        { id: 'st-4', title: 'Attach PAN and Aadhaar copies', completed: false },
        { id: 'st-5', title: 'Verify ledger entries', completed: false },
      ],
      userId,
    },
    {
      id: 'task-3',
      title: 'Hourly Posture & Hydration Check',
      description: 'Stay active and drink 250ml water every hour.',
      dueDate: todayStr,
      status: 'pending',
      priority: 'medium',
      categoryId: 'cat-health',
      createdAt: new Date().toISOString(),
      rolloverCount: 0,
      isRolledOver: false,
      recurring: {
        type: 'hourly_window',
        intervalHours: 1,
        windowStart: '09:00',
        windowEnd: '18:00',
      },
      reminders: [],
      subtasks: [],
      userId,
    },
    {
      id: 'task-4',
      title: 'Client Demo & Architecture Walkthrough',
      description: 'Showcase modern task workflow and responsive UI capabilities.',
      dueDate: tomorrowStr,
      dueTime: '16:30',
      status: 'pending',
      priority: 'medium',
      categoryId: 'cat-work',
      createdAt: new Date().toISOString(),
      rolloverCount: 0,
      isRolledOver: false,
      reminders: [{ id: 'rem-4', time: '16:00', type: 'specific_time' }],
      subtasks: [
        { id: 'st-6', title: 'Test dark and light mode', completed: true },
        { id: 'st-7', title: 'Verify document vault encryption', completed: true },
      ],
      userId,
    },
    {
      id: 'task-5',
      title: 'Morning 5K Jog & Cardio',
      dueDate: todayStr,
      dueTime: '06:30',
      status: 'completed',
      priority: 'low',
      categoryId: 'cat-health',
      createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
      completedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      rolloverCount: 0,
      isRolledOver: false,
      recurring: {
        type: 'daily',
      },
      reminders: [],
      subtasks: [],
      userId,
    },
  ];
}

const STORAGE_KEYS = {
  PROFILES: 'productivity_app_profiles_v1',
  ACTIVE_PROFILE_ID: 'productivity_app_active_profile_id_v1',
  TASKS: 'productivity_app_tasks_v1',
  CATEGORIES: 'productivity_app_categories_v1',
};

export const Storage = {
  getProfiles(): UserProfile[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILES);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Fallback
    }
    const initial = getInitialProfiles();
    this.saveProfiles(initial);
    return initial;
  },

  saveProfiles(profiles: UserProfile[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    } catch {
      // Ignore
    }
  },

  getActiveProfileId(): string {
    try {
      const id = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
      if (id) return id;
    } catch {
      // Ignore
    }
    const profiles = this.getProfiles();
    const id = profiles[0]?.id || 'profile-suhas';
    this.setActiveProfileId(id);
    return id;
  },

  setActiveProfileId(id: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, id);
    } catch {
      // Ignore
    }
  },

  getTasks(): Task[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Fallback
    }
    const activeProfileId = this.getActiveProfileId();
    const initial = getInitialTasks(activeProfileId);
    this.saveTasks(initial);
    return initial;
  },

  saveTasks(tasks: Task[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch {
      // Ignore
    }
  },

  getCategories(): Category[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Fallback
    }
    this.saveCategories(DEFAULT_CATEGORIES);
    return DEFAULT_CATEGORIES;
  },

  saveCategories(categories: Category[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch {
      // Ignore
    }
  },

  exportFullBackup(): string {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      profiles: this.getProfiles(),
      activeProfileId: this.getActiveProfileId(),
      tasks: this.getTasks(),
      categories: this.getCategories(),
    };
    return JSON.stringify(backupData, null, 2);
  },

  importFullBackup(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data && Array.isArray(data.profiles) && Array.isArray(data.tasks)) {
        if (data.profiles.length > 0) this.saveProfiles(data.profiles);
        if (data.activeProfileId) this.setActiveProfileId(data.activeProfileId);
        if (data.tasks) this.saveTasks(data.tasks);
        if (Array.isArray(data.categories)) this.saveCategories(data.categories);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  },

  resetToDemo(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILES);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
      localStorage.removeItem(STORAGE_KEYS.TASKS);
      localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    } catch {
      // Ignore
    }
  },
};

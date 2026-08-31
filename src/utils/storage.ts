import { Category, DocumentItem, Habit, Note, Task, UserProfile } from '../types';
import { formatDateToYYYYMMDD } from './naturalInput';

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    title: 'Morning 5K Run & Cardio',
    description: 'Outdoor cardio or treadmill to build aerobic stamina',
    category: 'health',
    icon: 'Activity',
    color: '#10B981',
    targetFrequency: 'daily',
    completedDates: [
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000 * 3)),
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000 * 2)),
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000)),
      formatDateToYYYYMMDD(new Date()),
    ],
    streak: 4,
    bestStreak: 12,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    userId: 'profile-suhas',
  },
  {
    id: 'habit-2',
    title: 'Drink 2.5L Filtered Water',
    description: 'Stay hydrated throughout the workday',
    category: 'health',
    icon: 'Droplets',
    color: '#3D75DE',
    targetFrequency: 'daily',
    completedDates: [
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000 * 2)),
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000)),
    ],
    streak: 2,
    bestStreak: 18,
    createdAt: new Date(Date.now() - 86400000 * 25).toISOString(),
    userId: 'profile-suhas',
  },
  {
    id: 'habit-3',
    title: '2 Hours Deep Focus Work',
    description: 'No social media or meetings during the morning window',
    category: 'productivity',
    icon: 'Zap',
    color: '#8B5CF6',
    targetFrequency: 'weekdays',
    completedDates: [
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000 * 4)),
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000 * 3)),
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000 * 2)),
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000)),
      formatDateToYYYYMMDD(new Date()),
    ],
    streak: 5,
    bestStreak: 14,
    createdAt: new Date(Date.now() - 86400000 * 40).toISOString(),
    userId: 'profile-suhas',
  },
  {
    id: 'habit-4',
    title: 'Read 20 Pages of Non-Fiction',
    description: 'System design, engineering leadership, or science',
    category: 'learning',
    icon: 'BookOpen',
    color: '#F59E0B',
    targetFrequency: 'daily',
    completedDates: [
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000)),
    ],
    streak: 1,
    bestStreak: 21,
    createdAt: new Date(Date.now() - 86400000 * 35).toISOString(),
    userId: 'profile-suhas',
  },
  {
    id: 'habit-5',
    title: 'Evening 10m Meditation',
    description: 'Decompress and reset before sleep',
    category: 'mindfulness',
    icon: 'Sparkles',
    color: '#EC4899',
    targetFrequency: 'daily',
    completedDates: [
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000 * 2)),
      formatDateToYYYYMMDD(new Date(Date.now() - 86400000)),
    ],
    streak: 2,
    bestStreak: 9,
    createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    userId: 'profile-suhas',
  },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Product Architecture & Cloud Roadmap',
    content: '1. Voice-to-task recognition powered by Gemini 3.5 Transcribe.\n2. Google Maps Grounding for accurate home/office geocoding in profile.\n3. Automatic rollover engine for unattended tasks past due date.\n4. Secure Firestore synchronization with local fallback caching.',
    color: 'emerald',
    pinned: true,
    tags: ['Architecture', 'Roadmap'],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    userId: 'profile-suhas',
  },
  {
    id: 'note-2',
    title: 'Meeting Notes: Q3 Productivity Kickoff',
    content: '- Finalize priority task view with tactile interactions.\n- Validate document vault PIN and AES masking for national IDs.\n- Test real-time reminder alarms across browser tabs.\n- Enable instant audio dictation for scratchpad notes.',
    color: 'blue',
    pinned: false,
    tags: ['Meeting', 'Productivity'],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    userId: 'profile-suhas',
  },
  {
    id: 'note-3',
    title: 'Quick Scratchpad & References',
    content: 'Tech stack checklist:\n- React 19 + TypeScript + Tailwind CSS\n- Gemini 3.5 Transcribe audio pipeline\n- Gemini 3.5 Flash Google Maps grounded API\n- Cloud Firestore real-time snapshot listener',
    color: 'amber',
    pinned: false,
    tags: ['Ideas', 'Checklist'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    userId: 'profile-suhas',
  },
];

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
  NOTES: 'productivity_app_notes_v1',
  HABITS: 'productivity_app_habits_v1',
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

  getNotes(): Note[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTES);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Fallback
    }
    this.saveNotes(INITIAL_NOTES);
    return INITIAL_NOTES;
  },

  saveNotes(notes: Note[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    } catch {
      // Ignore
    }
  },

  getHabits(): Habit[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HABITS);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // Fallback
    }
    this.saveHabits(INITIAL_HABITS);
    return INITIAL_HABITS;
  },

  saveHabits(habits: Habit[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
    } catch {
      // Ignore
    }
  },

  exportFullBackup(userEmail?: string, userId?: string): { jsonString: string; filename: string } {
    const profiles = this.getProfiles();
    const activeProfile = profiles[0];
    const email = userEmail || activeProfile?.email || 'user@allspace.app';
    const cleanEmail = email.replace(/[^a-zA-Z0-9]/g, '_');
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `allspace-backup-${cleanEmail}-${dateStr}.json`;

    const backupData = {
      version: '2.1',
      exportedAt: new Date().toISOString(),
      userEmail: email,
      userId: userId || activeProfile?.id || 'anonymous',
      profile: activeProfile,
      profiles: profiles,
      activeProfileId: this.getActiveProfileId(),
      tasks: this.getTasks(),
      categories: this.getCategories(),
      notes: this.getNotes(),
      habits: this.getHabits(),
      documentCount: activeProfile?.documents?.length || 0,
      taskCount: this.getTasks().length,
      noteCount: this.getNotes().length,
      habitCount: this.getHabits().length,
    };

    return {
      jsonString: JSON.stringify(backupData, null, 2),
      filename,
    };
  },

  parseBackupFile(jsonString: string): {
    valid: boolean;
    userEmail?: string;
    exportedAt?: string;
    taskCount: number;
    docCount: number;
    categoryCount: number;
    noteCount: number;
    habitCount: number;
    profileName?: string;
    data?: any;
    error?: string;
  } {
    try {
      const data = JSON.parse(jsonString);
      if (!data) return { valid: false, taskCount: 0, docCount: 0, categoryCount: 0, noteCount: 0, habitCount: 0, error: 'Empty backup file' };
      
      const profiles = Array.isArray(data.profiles) ? data.profiles : (data.profile ? [data.profile] : []);
      const tasks = Array.isArray(data.tasks) ? data.tasks : [];
      const categories = Array.isArray(data.categories) ? data.categories : [];
      const notes = Array.isArray(data.notes) ? data.notes : [];
      const habits = Array.isArray(data.habits) ? data.habits : [];
      const primaryProfile = profiles[0] || data.profile;
      const docCount = primaryProfile?.documents?.length || 0;

      if (!primaryProfile && tasks.length === 0 && categories.length === 0 && notes.length === 0 && habits.length === 0) {
        return { valid: false, taskCount: 0, docCount: 0, categoryCount: 0, noteCount: 0, habitCount: 0, error: 'Invalid backup structure' };
      }

      return {
        valid: true,
        userEmail: data.userEmail || primaryProfile?.email,
        exportedAt: data.exportedAt,
        taskCount: tasks.length,
        docCount,
        categoryCount: categories.length,
        noteCount: notes.length,
        habitCount: habits.length,
        profileName: primaryProfile?.name || 'User Profile',
        data,
      };
    } catch (e: any) {
      return { valid: false, taskCount: 0, docCount: 0, categoryCount: 0, noteCount: 0, habitCount: 0, error: e.message || 'Corrupted JSON' };
    }
  },

  importFullBackup(jsonString: string): { success: boolean; restoredProfile?: UserProfile; message?: string } {
    try {
      const parsed = this.parseBackupFile(jsonString);
      if (!parsed.valid || !parsed.data) {
        return { success: false, message: parsed.error || 'Failed to parse backup' };
      }

      const data = parsed.data;
      const profiles: UserProfile[] = Array.isArray(data.profiles)
        ? data.profiles
        : data.profile
        ? [data.profile]
        : [];

      if (profiles.length > 0) {
        this.saveProfiles(profiles);
        this.setActiveProfileId(profiles[0].id);
      }
      if (Array.isArray(data.tasks)) {
        this.saveTasks(data.tasks);
      }
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        this.saveCategories(data.categories);
      }
      if (Array.isArray(data.notes)) {
        this.saveNotes(data.notes);
      }
      if (Array.isArray(data.habits)) {
        this.saveHabits(data.habits);
      }

      return {
        success: true,
        restoredProfile: profiles[0],
        message: `Restored ${data.tasks?.length || 0} tasks, ${data.notes?.length || 0} notes, ${data.habits?.length || 0} habits, and profile for ${parsed.userEmail || profiles[0]?.email || 'user'}.`,
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Import error' };
    }
  },

  resetToDemo(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILES);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
      localStorage.removeItem(STORAGE_KEYS.TASKS);
      localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
      localStorage.removeItem(STORAGE_KEYS.NOTES);
      localStorage.removeItem(STORAGE_KEYS.HABITS);
    } catch {
      // Ignore
    }
  },
};

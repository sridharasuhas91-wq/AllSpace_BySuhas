import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ActiveView, Category, DocumentItem, FilterOptions, Habit, Note, Priority, Task, UserProfile } from './types';
import { Storage } from './utils/storage';
import { applySmartRollover } from './utils/rollover';
import { soundFx, fireCompletionConfetti } from './utils/audio';
import { NotificationService, ActiveAlert } from './utils/notifications';
import { formatDateToYYYYMMDD } from './utils/naturalInput';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { FirestoreSyncService } from './services/firestoreSync';

// Components
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TaskListView } from './components/TaskListView';
import { TaskModal } from './components/TaskModal';
import { CalendarView } from './components/CalendarView';
import { CategoriesView } from './components/CategoriesView';
import { DocumentVaultView } from './components/DocumentVaultView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { AccountView } from './components/AccountView';
import { NotesView } from './components/NotesView';
import { VoiceTaskModal } from './components/VoiceTaskModal';
import { VoiceNoteModal } from './components/VoiceNoteModal';
import { TimeBlockingPlanner } from './components/TimeBlockingPlanner';
import { HabitsView } from './components/HabitsView';
import { ShareModal } from './components/ShareModal';
import { BottomDock } from './components/BottomDock';
import { AuthModal } from './components/AuthModal';
import { LoginScreen } from './components/LoginScreen';

import {
  Bell,
  X,
  Loader2,
} from 'lucide-react';

export default function App() {
  // 1. Core State
  const [profiles, setProfiles] = useState<UserProfile[]>(() => Storage.getProfiles());
  const [categories, setCategories] = useState<Category[]>(() => Storage.getCategories());
  const [tasks, setTasks] = useState<Task[]>(() => Storage.getTasks());
  const [notes, setNotes] = useState<Note[]>(() => Storage.getNotes());
  const [habits, setHabits] = useState<Habit[]>(() => Storage.getHabits());
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [voiceTaskModalOpen, setVoiceTaskModalOpen] = useState(false);
  const [voiceNoteModalOpen, setVoiceNoteModalOpen] = useState(false);
  const [shareModalConfig, setShareModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    itemType: 'task' | 'task-list' | 'note' | 'timeline';
    tasks?: Task[];
    note?: Note;
    dateStr?: string;
  }>({
    isOpen: false,
    title: '',
    itemType: 'task-list',
  });

  const currentProfile = useMemo(() => {
    return profiles[0] || {
      id: 'profile-suhas',
      name: 'Suhas Sridhara',
      email: 'sridharasuhas91@gmail.com',
      phone: '+91 98450 12345',
      residentialAddress: 'Bangalore, Karnataka, India',
      officeAddress: 'Tech Park, Bangalore, India',
      theme: 'light',
      soundEnabled: true,
      notificationsEnabled: true,
      timeZone: 'local',
      documents: [],
      createdAt: new Date().toISOString(),
    };
  }, [profiles]);

  // Firebase Auth State Listener & Real-time Cloud Sync
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
      if (user) {
        // Setup real-time listener for user profile (addresses, preferences, phone, name)
        const unsubProfile = FirestoreSyncService.subscribeUserProfile(user.uid, (cloudProfile) => {
          if (cloudProfile) {
            setProfiles((prev) => {
              const currentDocs = prev[0]?.documents || [];
              const merged: UserProfile = {
                ...cloudProfile,
                id: user.uid,
                email: user.email || cloudProfile.email || '',
                name: cloudProfile.name || user.displayName || 'User',
                avatarUrl: cloudProfile.avatarUrl || user.photoURL || undefined,
                documents: cloudProfile.documents && cloudProfile.documents.length > 0 ? cloudProfile.documents : currentDocs,
              };
              Storage.saveProfiles([merged]);
              return [merged];
            });
          }
        });

        // Setup real-time listener for Document Vault items
        const unsubDocs = FirestoreSyncService.subscribeDocuments(user.uid, (cloudDocs) => {
          if (cloudDocs && cloudDocs.length > 0) {
            setProfiles((prev) => {
              const base = prev[0] || currentProfile;
              const updated: UserProfile = {
                ...base,
                id: user.uid,
                documents: cloudDocs,
              };
              Storage.saveProfiles([updated]);
              return [updated];
            });
          }
        });

        // Setup real-time listeners for user's tasks, categories, and notes in Firestore
        const unsubTasks = FirestoreSyncService.subscribeTasks(user.uid, (cloudTasks) => {
          if (cloudTasks && cloudTasks.length > 0) {
            setTasks(cloudTasks);
            Storage.saveTasks(cloudTasks);
          } else if (tasks.length > 0) {
            // First time login with existing local data: seed cloud
            FirestoreSyncService.syncLocalToCloud(user.uid, tasks, categories, currentProfile, notes, habits);
          }
        });

        const unsubCats = FirestoreSyncService.subscribeCategories(user.uid, (cloudCats) => {
          if (cloudCats && cloudCats.length > 0) {
            setCategories(cloudCats);
            Storage.saveCategories(cloudCats);
          }
        });

        const unsubNotes = FirestoreSyncService.subscribeNotes(user.uid, (cloudNotes) => {
          if (cloudNotes && cloudNotes.length > 0) {
            setNotes(cloudNotes);
            Storage.saveNotes(cloudNotes);
          }
        });

        const unsubHabits = FirestoreSyncService.subscribeHabits(user.uid, (cloudHabits) => {
          if (cloudHabits && cloudHabits.length > 0) {
            setHabits(cloudHabits);
            Storage.saveHabits(cloudHabits);
          }
        });

        return () => {
          unsubProfile();
          unsubDocs();
          unsubTasks();
          unsubCats();
          unsubNotes();
          unsubHabits();
        };
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Active view
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');

  // Filter state
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    search: '',
    status: 'all',
    priority: 'all',
    categoryId: 'all',
    sortBy: 'dueDate',
    sortOrder: 'asc',
  });

  // Modals & Navigation state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [draftTask, setDraftTask] = useState<Partial<Task> | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // In-app alert banners & tracking
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([]);
  const triggeredReminderKeysRef = React.useRef<Set<string>>(new Set());

  // 2. Sync Theme Mode to document root class
  useEffect(() => {
    if (currentProfile.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [currentProfile.theme]);

  // 3. Smart Rollover on initialization & midnight check
  useEffect(() => {
    const { updatedTasks, rolledCount } = applySmartRollover(tasks);
    if (rolledCount > 0) {
      setTasks(updatedTasks);
      Storage.saveTasks(updatedTasks);
    }
  }, []);

  // 4. Periodic reminder & notification ticker
  useEffect(() => {
    const checkReminders = () => {
      const { alerts } = NotificationService.checkDueReminders(
        tasks,
        currentProfile.soundEnabled,
        triggeredReminderKeysRef.current
      );

      if (alerts.length > 0) {
        setActiveAlerts((prev) => [...prev, ...alerts]);
      }
    };

    // Check immediately and every 5 seconds for pinpoint accuracy
    checkReminders();
    const interval = setInterval(checkReminders, 5000);
    return () => clearInterval(interval);
  }, [tasks, currentProfile.soundEnabled]);

  // 5. Global Escape Key Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTaskModalOpen(false);
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 6. State Modification Handlers
  const handleReloadAll = useCallback(() => {
    setProfiles(Storage.getProfiles());
    setCategories(Storage.getCategories());
    setTasks(Storage.getTasks());
    setNotes(Storage.getNotes());
  }, []);

  const handleUpdateCurrentProfile = (updated: UserProfile) => {
    const newProfiles = [updated];
    setProfiles(newProfiles);
    Storage.saveProfiles(newProfiles);
    if (currentUser) {
      FirestoreSyncService.saveUserProfile(currentUser.uid, updated);
    }
  };

  const handleToggleTheme = () => {
    const nextTheme = currentProfile.theme === 'dark' ? 'light' : 'dark';
    handleUpdateCurrentProfile({ ...currentProfile, theme: nextTheme });
  };

  const handleToggleSound = () => {
    handleUpdateCurrentProfile({
      ...currentProfile,
      soundEnabled: !currentProfile.soundEnabled,
    });
  };

  const handleChangeTimeZone = (tz: string) => {
    handleUpdateCurrentProfile({
      ...currentProfile,
      timeZone: tz,
    });
  };

  // Task Handlers
  const handleSaveTask = (
    taskData: Omit<Task, 'id' | 'createdAt'>,
    existingTaskId?: string
  ) => {
    let updated: Task[];
    let savedTask: Task;
    if (existingTaskId) {
      savedTask = { ...taskData, id: existingTaskId, createdAt: new Date().toISOString() };
      updated = tasks.map((t) => {
        if (t.id === existingTaskId) {
          savedTask = { ...taskData, id: existingTaskId, createdAt: t.createdAt };
          return savedTask;
        }
        return t;
      });
    } else {
      savedTask = {
        ...taskData,
        id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        createdAt: new Date().toISOString(),
        userId: currentUser ? currentUser.uid : currentProfile.id,
      };
      updated = [savedTask, ...tasks];
    }
    setTasks(updated);
    Storage.saveTasks(updated);

    // Sync to Cloud
    if (currentUser) {
      FirestoreSyncService.saveTask(currentUser.uid, savedTask);
    }

    // Audio unlock and notification permission request on user action
    soundFx.unlockAudioContext();
    if (savedTask.dueTime || (savedTask.reminders && savedTask.reminders.length > 0)) {
      if (NotificationService.getPermissionStatus() === 'default') {
        NotificationService.requestPermission();
      }
    }

    if (currentProfile.soundEnabled) {
      soundFx.playPop();
    }
    setTaskModalOpen(false);
    setTaskToEdit(null);
    setDraftTask(null);
  };

  const handleToggleTaskComplete = (task: Task) => {
    const isNowCompleted = task.status !== 'completed';
    const nextStatus = isNowCompleted ? 'completed' : 'pending';

    let targetTask: Task | null = null;
    const updatedTasks = tasks.map((t) => {
      if (t.id === task.id) {
        targetTask = {
          ...t,
          status: nextStatus as 'completed' | 'pending',
          completedAt: isNowCompleted ? new Date().toISOString() : undefined,
        };
        return targetTask;
      }
      return t;
    });

    setTasks(updatedTasks);
    Storage.saveTasks(updatedTasks);

    if (currentUser && targetTask) {
      FirestoreSyncService.saveTask(currentUser.uid, targetTask);
    }

    if (isNowCompleted) {
      if (currentProfile.soundEnabled) {
        soundFx.playComplete();
      }
      fireCompletionConfetti();
    } else {
      if (currentProfile.soundEnabled) {
        soundFx.playPop();
      }
    }
  };

  const handleToggleSubtask = (task: Task, subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    const allCompleted =
      updatedSubtasks.length > 0 && updatedSubtasks.every((st) => st.completed);

    let updatedTarget: Task | null = null;
    const updatedTasks = tasks.map((t) => {
      if (t.id === task.id) {
        updatedTarget = {
          ...t,
          subtasks: updatedSubtasks,
          status: allCompleted ? ('completed' as const) : t.status,
          completedAt: allCompleted ? new Date().toISOString() : t.completedAt,
        };
        return updatedTarget;
      }
      return t;
    });

    setTasks(updatedTasks);
    Storage.saveTasks(updatedTasks);

    if (currentUser && updatedTarget) {
      FirestoreSyncService.saveTask(currentUser.uid, updatedTarget);
    }

    if (allCompleted && currentProfile.soundEnabled) {
      soundFx.playComplete();
      fireCompletionConfetti();
    }
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = tasks.filter((t) => t.id !== taskId);
    setTasks(updated);
    Storage.saveTasks(updated);
    if (currentUser) {
      FirestoreSyncService.deleteTask(currentUser.uid, taskId);
    }
  };

  const handleDuplicateTask = (task: Task) => {
    const dup: Task = {
      ...task,
      id: `task-${Date.now()}`,
      title: `${task.title} (Copy)`,
      createdAt: new Date().toISOString(),
      status: 'pending',
      completedAt: undefined,
      isRolledOver: false,
      rolloverCount: 0,
      subtasks: task.subtasks.map((s) => ({ ...s, id: `sub-${Date.now()}-${Math.random()}`, completed: false })),
    };
    const updated = [dup, ...tasks];
    setTasks(updated);
    Storage.saveTasks(updated);
    if (currentUser) {
      FirestoreSyncService.saveTask(currentUser.uid, dup);
    }
    if (currentProfile.soundEnabled) soundFx.playPop();
  };

  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setDraftTask(null);
    setTaskModalOpen(true);
  };

  // Category Handlers
  const handleAddCategory = (newCat: Category) => {
    const updated = [...categories, newCat];
    setCategories(updated);
    Storage.saveCategories(updated);
    if (currentUser) {
      FirestoreSyncService.saveCategory(currentUser.uid, newCat);
    }
  };

  const handleUpdateCategory = (updatedCat: Category) => {
    const updated = categories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
    setCategories(updated);
    Storage.saveCategories(updated);
    if (currentUser) {
      FirestoreSyncService.saveCategory(currentUser.uid, updatedCat);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    const defaultCatId = categories.find((c) => c.id !== categoryId)?.id || 'cat-work';
    const updatedCats = categories.filter((c) => c.id !== categoryId);
    setCategories(updatedCats);
    Storage.saveCategories(updatedCats);

    const updatedTasks = tasks.map((t) =>
      t.categoryId === categoryId ? { ...t, categoryId: defaultCatId } : t
    );
    setTasks(updatedTasks);
    Storage.saveTasks(updatedTasks);

    if (currentUser) {
      FirestoreSyncService.deleteCategory(currentUser.uid, categoryId);
    }
  };

  // Document Vault Handlers
  const handleUpdateDocuments = (docs: DocumentItem[]) => {
    handleUpdateCurrentProfile({ ...currentProfile, documents: docs });
    if (currentUser) {
      // Also ensure all documents are saved to individual document subcollection
      for (const d of docs) {
        FirestoreSyncService.saveDocument(currentUser.uid, d);
      }
    }
  };

  // Notes & Scratchpad Handlers
  const handleSaveNote = (note: Note) => {
    const existingIndex = notes.findIndex((n) => n.id === note.id);
    let updatedNotes: Note[];
    if (existingIndex >= 0) {
      updatedNotes = notes.map((n) => (n.id === note.id ? note : n));
    } else {
      updatedNotes = [note, ...notes];
    }
    setNotes(updatedNotes);
    Storage.saveNotes(updatedNotes);

    if (currentUser) {
      FirestoreSyncService.saveNote(currentUser.uid, note);
    }

    if (currentProfile.soundEnabled) {
      soundFx.playPop();
    }
  };

  const handleDeleteNote = (noteId: string) => {
    const updatedNotes = notes.filter((n) => n.id !== noteId);
    setNotes(updatedNotes);
    Storage.saveNotes(updatedNotes);

    if (currentUser) {
      FirestoreSyncService.deleteNote(currentUser.uid, noteId);
    }
  };

  // Habits Handlers
  const handleSaveHabit = (habit: Habit) => {
    const existingIndex = habits.findIndex((h) => h.id === habit.id);
    let updatedHabits: Habit[];
    if (existingIndex >= 0) {
      updatedHabits = habits.map((h) => (h.id === habit.id ? habit : h));
    } else {
      updatedHabits = [habit, ...habits];
    }
    setHabits(updatedHabits);
    Storage.saveHabits(updatedHabits);

    if (currentUser) {
      FirestoreSyncService.saveHabit(currentUser.uid, habit);
    }
  };

  const handleDeleteHabit = (habitId: string) => {
    const updatedHabits = habits.filter((h) => h.id !== habitId);
    setHabits(updatedHabits);
    Storage.saveHabits(updatedHabits);

    if (currentUser) {
      FirestoreSyncService.deleteHabit(currentUser.uid, habitId);
    }
  };

  const handleOpenShareModal = (
    title: string,
    itemType: 'task' | 'task-list' | 'note' | 'timeline',
    tasksList?: Task[],
    noteItem?: Note,
    dateStr?: string
  ) => {
    setShareModalConfig({
      isOpen: true,
      title,
      itemType,
      tasks: tasksList,
      note: noteItem,
      dateStr,
    });
  };

  const handleConvertNoteToTask = (draft: Partial<Task>) => {
    setTaskToEdit(null);
    setDraftTask(draft);
    setTaskModalOpen(true);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      soundFx.playPop();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const pendingTasksCount = useMemo(() => {
    return tasks.filter((t) => t.status === 'pending').length;
  }, [tasks]);

  // Loading splash while checking auth state
  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-[#191C22] text-slate-900 dark:text-white">
        <Loader2 className="w-8 h-8 text-[#3D75DE] animate-spin mb-3" />
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Connecting to AllSpace Cloud...
        </p>
      </div>
    );
  }

  // Mandatory Authentication Gate
  if (!currentUser) {
    return (
      <LoginScreen
        onLoginSuccess={(user) => {
          setCurrentUser(user);
        }}
        onRestoreFromBackup={handleReloadAll}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBFA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors pb-24 overflow-x-hidden w-full max-w-full">
      {/* 1. Sleek Minimalist Header */}
      <Header
        currentProfile={currentProfile}
        currentUser={currentUser}
        activeView={activeView}
        onSelectView={(v) => {
          setActiveView(v);
          setFilterOptions((prev) => ({ ...prev, status: 'all', categoryId: 'all' }));
        }}
        pendingTasksCount={pendingTasksCount}
        notesCount={notes.length}
        habitsCount={habits.length}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
        onChangeTimeZone={handleChangeTimeZone}
        onOpenQuickAdd={() => {
          setTaskToEdit(null);
          setDraftTask(null);
          setTaskModalOpen(true);
        }}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onNavigateToDashboard={() => setActiveView('dashboard')}
        onNavigateToProfile={() => setActiveView('profile')}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* In-App Reminder Alerts Banner */}
      {activeAlerts.length > 0 && (
        <div className="fixed bottom-20 right-4 sm:bottom-20 sm:right-6 z-50 space-y-2 max-w-sm w-full">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-3.5 rounded-2xl bg-white dark:bg-[#232730] border-2 border-emerald-500 shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-4"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => soundFx.playTaskReminderAlarm(true)}
                  title="Replay reminder alarm sound"
                  className="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm transition-transform active:scale-90"
                >
                  <Bell className="w-4 h-4 animate-bounce" />
                </button>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {alert.taskTitle}
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                    ⏰ Time Alert: {alert.timeStr}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    const task = tasks.find((t) => t.id === alert.taskId);
                    if (task) handleToggleTaskComplete(task);
                    setActiveAlerts((prev) => prev.filter((a) => a.id !== alert.id));
                  }}
                  className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px] hover:bg-emerald-100"
                >
                  Done
                </button>
                <button
                  onClick={() =>
                    setActiveAlerts((prev) => prev.filter((a) => a.id !== alert.id))
                  }
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  title="Dismiss alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Main Content Area */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6 lg:gap-8">
        {/* Navigation Sidebar (Collapsible & Mobile Drawer) */}
        <Sidebar
          activeView={activeView}
          onSelectView={(v) => {
            setActiveView(v);
            setFilterOptions((prev) => ({ ...prev, status: 'all', categoryId: 'all' }));
          }}
          tasks={tasks}
          categories={categories}
          notes={notes}
          habits={habits}
          selectedCategoryId={filterOptions.categoryId}
          onSelectCategoryFilter={(catId) => {
            setFilterOptions((prev) => ({ ...prev, categoryId: catId }));
            if (activeView === 'vault' || activeView === 'profile' || activeView === 'notes' || activeView === 'habits') {
              setActiveView('dashboard');
            }
          }}
          onOpenQuickAdd={() => {
            setTaskToEdit(null);
            setDraftTask(null);
            setTaskModalOpen(true);
          }}
          isOpenMobile={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 min-w-0">
          {/* Active View Router */}
          {activeView === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              categories={categories}
              habits={habits}
              profile={currentProfile}
              onFilterStatus={(st) => {
                setFilterOptions((prev) => ({ ...prev, status: st }));
                setActiveView('today');
              }}
              onFilterPriority={(pr) => {
                setFilterOptions((prev) => ({ ...prev, priority: pr }));
                setActiveView('today');
              }}
              onNavigateToView={(v) => setActiveView(v)}
              onToggleComplete={handleToggleTaskComplete}
              onEditTask={handleOpenEditModal}
              onDeleteTask={handleDeleteTask}
              onDuplicateTask={handleDuplicateTask}
              onToggleSubtask={handleToggleSubtask}
              onAddTask={(newTask) => handleSaveTask(newTask)}
              onOpenVoiceTaskModal={() => setVoiceTaskModalOpen(true)}
              onOpenQuickVoiceNote={() => setVoiceNoteModalOpen(true)}
              userId={currentProfile.id}
            />
          )}

          {/* Habits & Daily Streaks */}
          {activeView === 'habits' && (
            <HabitsView
              habits={habits}
              userId={currentProfile.id}
              onSaveHabit={handleSaveHabit}
              onDeleteHabit={handleDeleteHabit}
            />
          )}

          {/* Task Lists (Today, Upcoming, Needs Attention [Overdue, Rolled Over], Completed) */}
          {(activeView === 'today' ||
            activeView === 'upcoming' ||
            activeView === 'overdue' ||
            activeView === 'rolled_over' ||
            activeView === 'completed') && (
            <TaskListView
              activeView={activeView}
              tasks={tasks}
              categories={categories}
              filterOptions={filterOptions}
              onUpdateFilter={(up) => setFilterOptions((prev) => ({ ...prev, ...up }))}
              onToggleComplete={handleToggleTaskComplete}
              onToggleSubtask={handleToggleSubtask}
              onEditTask={handleOpenEditModal}
              onDeleteTask={handleDeleteTask}
              onDuplicateTask={handleDuplicateTask}
              onOpenQuickAdd={() => {
                setTaskToEdit(null);
                setDraftTask(null);
                setTaskModalOpen(true);
              }}
            />
          )}

          {/* Calendar Views (Day, Week, Month, Timeline) */}
          {(activeView === 'calendar' ||
            activeView === 'calendar_day' ||
            activeView === 'calendar_week' ||
            activeView === 'calendar_month' ||
            activeView === 'calendar_timeline' ||
            activeView === 'planner') && (
            <CalendarView
              tasks={tasks}
              categories={categories}
              initialMode={
                activeView === 'calendar_day'
                  ? 'day'
                  : activeView === 'calendar_week'
                  ? 'week'
                  : activeView === 'calendar_timeline' || activeView === 'planner'
                  ? 'timeline'
                  : 'month'
              }
              onToggleComplete={handleToggleTaskComplete}
              onToggleSubtask={handleToggleSubtask}
              onEditTask={handleOpenEditModal}
              onDeleteTask={handleDeleteTask}
              onDuplicateTask={handleDuplicateTask}
              onOpenQuickAddForDate={(dateStr) => {
                setTaskToEdit(null);
                setDraftTask({ dueDate: dateStr });
                setTaskModalOpen(true);
              }}
              onOpenShareModal={(dateStr, tasksList) =>
                handleOpenShareModal('Timeline Schedule', 'timeline', tasksList, undefined, dateStr)
              }
            />
          )}

          {/* Categories Views (All Categories, Create Category, Manage Categories) */}
          {(activeView === 'categories' ||
            activeView === 'categories_all' ||
            activeView === 'categories_create' ||
            activeView === 'categories_manage') && (
            <CategoriesView
              categories={categories}
              tasks={tasks}
              initialMode={
                activeView === 'categories_create'
                  ? 'create'
                  : activeView === 'categories_manage'
                  ? 'manage'
                  : 'all'
              }
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              onFilterByCategory={(catId) => {
                setFilterOptions((prev) => ({ ...prev, categoryId: catId }));
                setActiveView('today');
              }}
            />
          )}

          {/* Notes & Scratchpad */}
          {activeView === 'notes' && (
            <NotesView
              notes={notes}
              userId={currentProfile.id}
              categories={categories}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onConvertNoteToTask={handleConvertNoteToTask}
              onOpenShareModal={(note) =>
                handleOpenShareModal(note.title || 'Note', 'note', undefined, note)
              }
            />
          )}

          {/* Document Vault */}
          {activeView === 'vault' && (
            <DocumentVaultView
              currentProfile={currentProfile}
              onUpdateDocuments={handleUpdateDocuments}
            />
          )}

          {/* Unified Account Hub (Profile & Settings) */}
          {(activeView === 'account' || activeView === 'profile' || activeView === 'settings') && (
            <AccountView
              currentProfile={currentProfile}
              currentUser={currentUser}
              onUpdateCurrentProfile={handleUpdateCurrentProfile}
              onToggleTheme={handleToggleTheme}
              onToggleSound={handleToggleSound}
              onReloadAllData={handleReloadAll}
              onOpenAuthModal={() => setAuthModalOpen(true)}
              onLogout={handleLogout}
              onNavigateToVault={() => setActiveView('vault')}
              initialTab={activeView === 'settings' ? 'settings' : 'profile'}
            />
          )}
        </main>
      </div>

      {/* 3. Floating Bottom Action Dock (Voice Note + New Task) */}
      <BottomDock
        onOpenQuickAdd={() => {
          setTaskToEdit(null);
          setDraftTask(null);
          setTaskModalOpen(true);
        }}
        onOpenQuickVoiceNote={() => setVoiceNoteModalOpen(true)}
      />

      {/* 4. Task Modal */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setTaskToEdit(null);
          setDraftTask(null);
        }}
        taskToEdit={taskToEdit}
        draftTask={draftTask}
        categories={categories}
        userId={currentProfile.id}
        onSaveTask={handleSaveTask}
      />

      {/* 5. Voice AI Task Modal */}
      <VoiceTaskModal
        isOpen={voiceTaskModalOpen}
        onClose={() => setVoiceTaskModalOpen(false)}
        categories={categories}
        userId={currentProfile.id}
        onSaveTask={(newTask) => handleSaveTask(newTask)}
      />

      {/* 6. Quick Voice Note Modal */}
      <VoiceNoteModal
        isOpen={voiceNoteModalOpen}
        onClose={() => setVoiceNoteModalOpen(false)}
        userId={currentProfile.id}
        categories={categories}
        onSaveNote={handleSaveNote}
      />

      {/* 7. Share & Export Modal */}
      <ShareModal
        isOpen={shareModalConfig.isOpen}
        onClose={() => setShareModalConfig((prev) => ({ ...prev, isOpen: false }))}
        title={shareModalConfig.title}
        itemType={shareModalConfig.itemType}
        tasks={shareModalConfig.tasks}
        note={shareModalConfig.note}
        dateStr={shareModalConfig.dateStr}
        categories={categories}
      />

      {/* 8. Cloud Sync & Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        currentProfile={currentProfile}
      />
    </div>
  );
}

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ActiveView,
  Category,
  DocumentItem,
  FilterOptions,
  Priority,
  Task,
  UserProfile,
} from './types';
import { Storage } from './utils/storage';
import { applySmartRollover } from './utils/rollover';
import { soundFx, fireCompletionConfetti } from './utils/audio';
import { NotificationService, ActiveAlert } from './utils/notifications';
import { formatDateToYYYYMMDD } from './utils/naturalInput';
import { auth } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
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
import { BottomDock } from './components/BottomDock';
import { AuthModal } from './components/AuthModal';

import {
  Bell,
  X,
} from 'lucide-react';

export default function App() {
  // 1. Core State
  const [profiles, setProfiles] = useState<UserProfile[]>(() => Storage.getProfiles());
  const [categories, setCategories] = useState<Category[]>(() => Storage.getCategories());
  const [tasks, setTasks] = useState<Task[]>(() => Storage.getTasks());
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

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
    const unsubscribeAuth迷 = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        // If user logged in, update profile email/id
        if (user.email && user.email !== currentProfile?.email) {
          const updated = {
            ...currentProfile,
            id: user.uid,
            email: user.email,
            name: user.displayName || currentProfile?.name || 'User',
            avatarUrl: user.photoURL || currentProfile?.avatarUrl,
          };
          setProfiles([updated]);
          Storage.saveProfiles([updated]);
        }

        // Setup real-time listeners for user's tasks & categories in Firestore
        const unsubTasks = FirestoreSyncService.subscribeTasks(user.uid, (cloudTasks) => {
          if (cloudTasks && cloudTasks.length > 0) {
            setTasks(cloudTasks);
            Storage.saveTasks(cloudTasks);
          } else if (tasks.length > 0) {
            // First time login with existing local tasks: seed cloud
            FirestoreSyncService.syncLocalToCloud(user.uid, tasks, categories, currentProfile);
          }
        });

        const unsubCats逗 = FirestoreSyncService.subscribeCategories(user.uid, (cloudCats) => {
          if (cloudCats && cloudCats.length > 0) {
            setCategories(cloudCats);
            Storage.saveCategories(cloudCats);
          }
        });

        return () => {
          unsubTasks();
          unsubCats逗();
        };
      }
    });

    return () => unsubscribeAuth迷();
  }, [currentProfile.id]);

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

    // Check immediately and every 20 seconds
    checkReminders();
    const interval = setInterval(checkReminders, 20000);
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
  }, []);

  const handleUpdateCurrentProfile = (updated: UserProfile) => {
    const newProfiles = [updated];
    setProfiles(newProfiles);
    Storage.saveProfiles(newProfiles);
    if (currentUser) {
      FirestoreSyncService.saveUserProfile(updated);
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
  };

  const pendingTasksCount = useMemo(() => {
    return tasks.filter((t) => t.status === 'pending').length;
  }, [tasks]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBFA] dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 transition-colors pb-24">
      {/* 1. Sleek Minimalist Header */}
      <Header
        currentProfile={currentProfile}
        currentUser={currentUser}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
        onChangeTimeZone={handleChangeTimeZone}
        onOpenQuickAdd={() => {
          setTaskToEdit(null);
          setDraftTask(null);
          setTaskModalOpen(true);
        }}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onNavigateToProfile={() => setActiveView('profile')}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />

      {/* In-App Reminder Alerts Banner */}
      {activeAlerts.length > 0 && (
        <div className="fixed bottom-20 right-4 sm:bottom-20 sm:right-6 z-50 space-y-2 max-w-sm w-full">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-500 shadow-xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-4"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Bell className="w-3.5 h-3.5" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {alert.taskTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Scheduled for {alert.timeStr}
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  setActiveAlerts((prev) => prev.filter((a) => a.id !== alert.id))
                }
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 2. Main Content Area */}
      <div className="flex-1 flex max-w-5xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Navigation Sidebar (Collapsible & Mobile Drawer) */}
        <Sidebar
          activeView={activeView}
          onSelectView={(v) => {
            setActiveView(v);
            setFilterOptions((prev) => ({ ...prev, status: 'all', categoryId: 'all' }));
          }}
          tasks={tasks}
          categories={categories}
          selectedCategoryId={filterOptions.categoryId}
          onSelectCategoryFilter={(catId) => {
            setFilterOptions((prev) => ({ ...prev, categoryId: catId }));
            if (activeView === 'vault' || activeView === 'profile') {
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
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 min-w-0">
          {/* Active View Router */}
          {activeView === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              categories={categories}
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
              userId={currentProfile.id}
            />
          )}

          {(activeView === 'today' ||
            activeView === 'upcoming' ||
            activeView === 'overdue' ||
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

          {activeView === 'calendar' && (
            <CalendarView
              tasks={tasks}
              categories={categories}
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
            />
          )}

          {activeView === 'categories' && (
            <CategoriesView
              categories={categories}
              tasks={tasks}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
              onFilterByCategory={(catId) => {
                setFilterOptions((prev) => ({ ...prev, categoryId: catId }));
                setActiveView('today');
              }}
            />
          )}

          {activeView === 'vault' && (
            <DocumentVaultView
              currentProfile={currentProfile}
              onUpdateDocuments={handleUpdateDocuments}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              currentProfile={currentProfile}
              currentUser={currentUser}
              onUpdateCurrentProfile={handleUpdateCurrentProfile}
              onToggleTheme={handleToggleTheme}
              onToggleSound={handleToggleSound}
              onReloadAllData={handleReloadAll}
              onOpenAuthModal={() => setAuthModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* 3. Floating Bottom Navigation Pill Dock */}
      <BottomDock
        activeView={activeView}
        onNavigate={(v) => setActiveView(v)}
        onOpenQuickAdd={() => {
          setTaskToEdit(null);
          setDraftTask(null);
          setTaskModalOpen(true);
        }}
        pendingTasksCount={pendingTasksCount}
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

      {/* 5. Cloud Sync & Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        currentProfile={currentProfile}
      />
    </div>
  );
}

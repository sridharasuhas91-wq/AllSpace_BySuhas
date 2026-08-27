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

// Components
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { QuickAddBar } from './components/QuickAddBar';
import { DashboardView } from './components/DashboardView';
import { TaskListView } from './components/TaskListView';
import { TaskModal } from './components/TaskModal';
import { CalendarView } from './components/CalendarView';
import { CategoriesView } from './components/CategoriesView';
import { DocumentVaultView } from './components/DocumentVaultView';
import { ProfileView } from './components/ProfileView';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';

import {
  LayoutDashboard,
  CalendarCheck,
  Calendar as CalendarIcon,
  Shield,
  User,
  Plus,
  RotateCcw,
  Bell,
  X,
} from 'lucide-react';

export default function App() {
  // 1. Core State
  const [profiles, setProfiles] = useState<UserProfile[]>(() => Storage.getProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() => Storage.getActiveProfileId());
  const [categories, setCategories] = useState<Category[]>(() => Storage.getCategories());
  const [tasks, setTasks] = useState<Task[]>(() => Storage.getTasks());

  const currentProfile = useMemo(() => {
    return profiles.find((p) => p.id === activeProfileId) || profiles[0] || {
      id: 'default',
      name: 'User',
      email: '',
      phone: '',
      residentialAddress: '',
      officeAddress: '',
      theme: 'light',
      soundEnabled: true,
      notificationsEnabled: true,
      documents: [],
      createdAt: new Date().toISOString(),
    };
  }, [profiles, activeProfileId]);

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
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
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

  // 5. Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (e.key === 'Escape') {
        setTaskModalOpen(false);
        setShortcutsModalOpen(false);
        setMobileMenuOpen(false);
        return;
      }

      if (isInput) return;

      const key = e.key.toLowerCase();
      if (key === 'n') {
        e.preventDefault();
        setTaskToEdit(null);
        setDraftTask(null);
        setTaskModalOpen(true);
      } else if (key === '/') {
        e.preventDefault();
        const searchInput = document.getElementById('header-search-input');
        searchInput?.focus();
      } else if (key === 'd') {
        setActiveView('dashboard');
      } else if (key === 't') {
        setActiveView('today');
      } else if (key === 'u') {
        setActiveView('upcoming');
      } else if (key === 'o') {
        setActiveView('overdue');
      } else if (key === 'c') {
        setActiveView('calendar');
      } else if (key === 'v') {
        setActiveView('vault');
      } else if (key === 'p') {
        setActiveView('profile');
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsModalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 6. State Modification Handlers
  const handleReloadAll = useCallback(() => {
    setProfiles(Storage.getProfiles());
    setActiveProfileId(Storage.getActiveProfileId());
    setCategories(Storage.getCategories());
    setTasks(Storage.getTasks());
  }, []);

  const handleSelectProfile = (profileId: string) => {
    setActiveProfileId(profileId);
    Storage.setActiveProfileId(profileId);
  };

  const handleUpdateCurrentProfile = (updated: UserProfile) => {
    const newProfiles = profiles.map((p) => (p.id === updated.id ? updated : p));
    setProfiles(newProfiles);
    Storage.saveProfiles(newProfiles);
  };

  const handleAddNewProfile = (newProfile: UserProfile) => {
    const updated = [...profiles, newProfile];
    setProfiles(updated);
    Storage.saveProfiles(updated);
    setActiveProfileId(newProfile.id);
    Storage.setActiveProfileId(newProfile.id);
  };

  const handleDeleteProfile = (profileId: string) => {
    if (profiles.length <= 1) return;
    const remaining = profiles.filter((p) => p.id !== profileId);
    setProfiles(remaining);
    Storage.saveProfiles(remaining);
    if (activeProfileId === profileId) {
      setActiveProfileId(remaining[0].id);
      Storage.setActiveProfileId(remaining[0].id);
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

  // Task Handlers
  const handleSaveTask = (
    taskData: Omit<Task, 'id' | 'createdAt'>,
    existingTaskId?: string
  ) => {
    let updated: Task[];
    if (existingTaskId) {
      updated = tasks.map((t) =>
        t.id === existingTaskId ? { ...taskData, id: existingTaskId, createdAt: t.createdAt } : t
      );
    } else {
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        createdAt: new Date().toISOString(),
      };
      updated = [newTask, ...tasks];
    }
    setTasks(updated);
    Storage.saveTasks(updated);
  };

  const handleToggleTaskComplete = (task: Task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    const nowISO = nextStatus === 'completed' ? new Date().toISOString() : undefined;

    // Trigger celebration if marking complete!
    if (nextStatus === 'completed') {
      soundFx.playCompletionSound(currentProfile.soundEnabled);
      fireCompletionConfetti();
    }

    const updated = tasks.map((t) =>
      t.id === task.id ? { ...t, status: nextStatus, completedAt: nowISO } : t
    );
    setTasks(updated);
    Storage.saveTasks(updated);
  };

  const handleToggleSubtask = (task: Task, subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    const updated = tasks.map((t) =>
      t.id === task.id ? { ...t, subtasks: updatedSubtasks } : t
    );
    setTasks(updated);
    Storage.saveTasks(updated);
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = tasks.filter((t) => t.id !== taskId);
    setTasks(updated);
    Storage.saveTasks(updated);
  };

  const handleDuplicateTask = (task: Task) => {
    const duplicated: Task = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title: `${task.title} (Copy)`,
      status: 'pending',
      completedAt: undefined,
      createdAt: new Date().toISOString(),
    };
    const updated = [duplicated, ...tasks];
    setTasks(updated);
    Storage.saveTasks(updated);
  };

  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setDraftTask(null);
    setTaskModalOpen(true);
  };

  const handleOpenDraftModal = (draft: Partial<Task>) => {
    setTaskToEdit(null);
    setDraftTask(draft);
    setTaskModalOpen(true);
  };

  // Category Handlers
  const handleAddCategory = (catData: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...catData,
      id: `cat-${Date.now()}`,
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    Storage.saveCategories(updated);
  };

  const handleUpdateCategory = (updatedCat: Category) => {
    const updated = categories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
    setCategories(updated);
    Storage.saveCategories(updated);
  };

  const handleDeleteCategory = (categoryId: string) => {
    const defaultCatId = categories.find((c) => c.id !== categoryId)?.id || 'cat-work';
    const updatedCats = categories.filter((c) => c.id !== categoryId);
    setCategories(updatedCats);
    Storage.saveCategories(updatedCats);

    // Reassign orphaned tasks to default category
    const updatedTasks = tasks.map((t) =>
      t.categoryId === categoryId ? { ...t, categoryId: defaultCatId } : t
    );
    setTasks(updatedTasks);
    Storage.saveTasks(updatedTasks);
  };

  // Document Vault Handlers
  const handleUpdateDocuments = (docs: DocumentItem[]) => {
    handleUpdateCurrentProfile({ ...currentProfile, documents: docs });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* 1. Header */}
      <Header
        currentProfile={currentProfile}
        allProfiles={profiles}
        onSelectProfile={handleSelectProfile}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
        searchQuery={filterOptions.search}
        onSearchChange={(q) => setFilterOptions((prev) => ({ ...prev, search: q }))}
        onOpenQuickAdd={() => {
          setTaskToEdit(null);
          setDraftTask(null);
          setTaskModalOpen(true);
        }}
        onOpenShortcuts={() => setShortcutsModalOpen(true)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onNavigateToProfile={() => setActiveView('profile')}
      />

      {/* In-App Reminder Alerts Banner */}
      {activeAlerts.length > 0 && (
        <div className="fixed bottom-16 right-4 sm:bottom-6 sm:right-6 z-40 space-y-2 max-w-sm w-full">
          {activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#3D75DE] shadow-xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-4"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#3D75DE] text-white flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Reminder: {alert.taskTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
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

      {/* 2. Main Content Area (Sidebar + View Canvas) */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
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
          onOpenShortcuts={() => setShortcutsModalOpen(true)}
          isOpenMobile={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-5xl">
          {/* Quick Natural Input Bar on top of Tasks views */}
          {activeView !== 'vault' && activeView !== 'profile' && activeView !== 'categories' && (
            <div className="mb-6">
              <QuickAddBar
                categories={categories}
                userId={currentProfile.id}
                onAddTask={(newTask) => handleSaveTask(newTask)}
                onOpenFullModalWithDraft={handleOpenDraftModal}
              />
            </div>
          )}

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
              onFilterCategory={(catId) => {
                setFilterOptions((prev) => ({ ...prev, categoryId: catId }));
                setActiveView('today');
              }}
              onNavigateToView={(v) => setActiveView(v)}
              onToggleComplete={handleToggleTaskComplete}
              onEditTask={handleOpenEditModal}
              onOpenQuickAdd={() => {
                setTaskToEdit(null);
                setDraftTask(null);
                setTaskModalOpen(true);
              }}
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
              allProfiles={profiles}
              onUpdateCurrentProfile={handleUpdateCurrentProfile}
              onSelectProfile={handleSelectProfile}
              onAddNewProfile={handleAddNewProfile}
              onDeleteProfile={handleDeleteProfile}
              onToggleTheme={handleToggleTheme}
              onToggleSound={handleToggleSound}
              onReloadAllData={handleReloadAll}
            />
          )}
        </main>
      </div>

      {/* 3. Mobile Bottom Navigation Bar */}
      <nav className="md:hidden sticky bottom-0 z-30 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-around">
        <button
          onClick={() => setActiveView('dashboard')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            activeView === 'dashboard'
              ? 'text-[#3D75DE]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => setActiveView('today')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            activeView === 'today' ? 'text-[#3D75DE]' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Today</span>
        </button>

        {/* Center Quick Add floating button */}
        <button
          onClick={() => {
            setTaskToEdit(null);
            setDraftTask(null);
            setTaskModalOpen(true);
          }}
          className="w-10 h-10 -mt-4 rounded-full bg-[#3D75DE] text-white flex items-center justify-center shadow-lg shadow-[#3D75DE]/40 active:scale-95 transition-transform"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </button>

        <button
          onClick={() => setActiveView('calendar')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            activeView === 'calendar'
              ? 'text-[#3D75DE]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>Calendar</span>
        </button>

        <button
          onClick={() => setActiveView('vault')}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            activeView === 'vault' ? 'text-indigo-500' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Vault</span>
        </button>
      </nav>

      {/* 4. Full Task Create / Edit Modal */}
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

      {/* 5. Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />
    </div>
  );
}

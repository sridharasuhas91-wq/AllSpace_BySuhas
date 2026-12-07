import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Volume2,
  Bell,
  Clock,
  Cloud,
  Check,
  RotateCcw,
  Download,
  Upload,
  Shield,
  Settings as SettingsIcon,
  LogOut,
  Search,
  ChevronRight,
  FolderOpen,
  Calendar,
  CalendarCheck,
  CheckCircle,
  LayoutDashboard,
  StickyNote,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ActiveView, Category, Note, Task, UserProfile } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { NotificationService } from '../utils/notifications';
import { soundFx } from '../utils/audio';
import { Storage } from '../utils/storage';

interface SettingsViewProps {
  currentProfile: UserProfile;
  currentUser?: FirebaseUser | null;
  tasks?: Task[];
  notes?: Note[];
  categories?: Category[];
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onReloadAllData: () => void;
  onOpenAuthModal?: () => void;
  onSelectView?: (view: ActiveView) => void;
  onNavigateToVault?: () => void;
  onNavigateToCategories?: () => void;
  onNavigateToPlanner?: () => void;
  onLogout?: () => void;
  isEmbeddedInAccount?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentProfile,
  currentUser,
  tasks = [],
  notes = [],
  categories = [],
  onUpdateCurrentProfile,
  onToggleTheme,
  onToggleSound,
  onReloadAllData,
  onOpenAuthModal,
  onSelectView,
  onNavigateToVault,
  onNavigateToCategories,
  onNavigateToPlanner,
  onLogout,
  isEmbeddedInAccount = false,
}) => {
  const isDark = document.documentElement.classList.contains('dark');
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    NotificationService.getPermissionStatus()
  );
  const [testNotifSent, setTestNotifSent] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [saveBanner, setSaveBanner] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];
  const todayPendingCount = tasks.filter(
    (t) => t.status === 'pending' && t.dueDate === todayStr
  ).length;
  const upcomingCount = tasks.filter(
    (t) => t.status === 'pending' && t.dueDate > todayStr
  ).length;
  const rolledOverCount = tasks.filter(
    (t) => t.status === 'pending' && (t.isRolledOver || t.rolloverCount > 0)
  ).length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const navigate = (view: ActiveView) => {
    if (onSelectView) {
      onSelectView(view);
      return;
    }
    if (view === 'vault') onNavigateToVault?.();
    else if (view.startsWith('categories')) onNavigateToCategories?.();
    else if (view === 'calendar' || view === 'planner') onNavigateToPlanner?.();
  };

  const handleRequestNotif = async () => {
    const perm = await NotificationService.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      NotificationService.sendNotification('Notifications Enabled', {
        body: 'You will now receive reminder alerts for your scheduled tasks.',
      });
    }
  };

  const handleSendTestNotification = () => {
    NotificationService.sendNotification('Productivity Alert', {
      body: 'This is a test notification from your workspace.',
    });
    if (currentProfile.soundEnabled) {
      soundFx.playTaskReminderAlarm(true, 4);
    }
    setTestNotifSent(true);
    setTimeout(() => setTestNotifSent(false), 3000);
  };

  const handleExportBackup = () => {
    const { jsonString, filename } = Storage.exportFullBackup(currentProfile.email);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      const result = Storage.importFullBackup(content);
      if (result.success) {
        setImportStatus(result.message || 'Backup restored successfully!');
        onReloadAllData();
      } else {
        setImportStatus(result.message || 'Failed to parse backup JSON file.');
      }
      setTimeout(() => setImportStatus(null), 4000);
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    if (window.confirm('Are you sure you want to reset all tasks and categories to the clean initial state?')) {
      Storage.resetToDemo();
      onReloadAllData();
    }
  };

  const handleTimeFormatChange = (fmt: '12h' | '24h') => {
    onUpdateCurrentProfile({
      ...currentProfile,
      timeFormat: fmt,
    });
    setSaveBanner(true);
    setTimeout(() => setSaveBanner(false), 2500);
  };

  const q = searchQuery.trim().toLowerCase();
  const matches = (keywords: string) => !q || keywords.toLowerCase().includes(q);

  const showTaskDashboard = matches('dashboard home overview');
  const showTaskToday = matches('today pending tasks due');
  const showTaskUpcoming = matches('upcoming future scheduled tasks');
  const showTaskRolledOver = matches('rolled over overdue missed tasks');
  const showTaskCompleted = matches('completed done finished history');
  const showTasksGroup =
    Boolean(onSelectView) &&
    (showTaskDashboard || showTaskToday || showTaskUpcoming || showTaskRolledOver || showTaskCompleted);

  const showPrefAppearance = matches('color theme dark light mode appearance');
  const showPrefSound = matches('tactile audio sound chime alarm');
  const showPrefClock = matches('clock format 12h 24h time device');
  const showPrefAlerts = matches('notifications permission alerts test alarm');
  const showPreferencesGroup =
    showPrefAppearance || showPrefSound || showPrefClock || showPrefAlerts;

  const showPlanPlanner = matches('day planning planner calendar schedule');
  const showPlanNotes = matches('notes scratchpad quick voice');
  const showPlanCategoriesAll = matches('categories all tags labels');
  const showPlanCategoriesCreate = matches('create category new label');
  const showPlanCategoriesManage = matches('manage categories edit delete');
  const showPlanVault = matches('document vault identity files');
  const showPlanningGroup =
    showPlanPlanner ||
    showPlanNotes ||
    showPlanCategoriesAll ||
    showPlanCategoriesCreate ||
    showPlanCategoriesManage ||
    showPlanVault;

  const showDataCloud = matches('backup sync cloud storage firestore account');
  const showDataExport = matches('export json backup download');
  const showDataRestore = matches('restore import json backup');
  const showDataReset = matches('reset data clear workspace');
  const showDataGroup = showDataCloud || showDataExport || showDataRestore || showDataReset;

  const TogglePill = ({ checked, onClick, label }: { checked: boolean; onClick: () => void; label: string }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
        checked ? 'bg-emerald-500' : 'bg-[#D5D1E6] dark:bg-slate-700'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Standalone Header (only shown if NOT embedded in AccountView) */}
      {!isEmbeddedInAccount && (
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#18183A] dark:text-white">
                More &amp; Preferences
              </h2>
              <p className="text-xs text-[#6E7187] dark:text-slate-400">
                Navigate lists, workspace tools, appearance, and backups.
              </p>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-2xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      )}

      {/* Search Settings Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#8D90A6] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search settings & shortcuts"
          className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 text-sm text-[#18183A] dark:text-white placeholder-[#8D90A6] focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/25 focus:border-[#6D4AFF] allspace-card"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8D90A6] hover:text-[#18183A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Feedback Banners */}
      {saveBanner && (
        <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          Preferences updated
        </div>
      )}
      {importStatus && (
        <div className="px-4 py-2.5 rounded-2xl bg-[#EFEAFF] text-[#6D4AFF] dark:bg-[#6D4AFF]/20 dark:text-[#A995FF] text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>{importStatus}</span>
        </div>
      )}

      {/* Grouped Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="space-y-5">
          {/* TASKS & VIEWS (Unified from Left Menu) */}
          {showTasksGroup && (
            <div className="space-y-2.5">
              <p className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8D90A6] dark:text-slate-400">
                TASKS &amp; VIEWS
              </p>
              <div className="rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card divide-y divide-[#F1EEF9] dark:divide-slate-800/80 overflow-hidden">
                {showTaskDashboard && (
                  <button
                    type="button"
                    onClick={() => navigate('dashboard')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <LayoutDashboard className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Dashboard</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Daily summary &amp; quick actions
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}

                {showTaskToday && (
                  <button
                    type="button"
                    onClick={() => navigate('today')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <CalendarCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Today</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Tasks scheduled for today
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {todayPendingCount > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#6D4AFF] text-white tabular-nums">
                          {todayPendingCount}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#8D90A6]" />
                    </div>
                  </button>
                )}

                {showTaskUpcoming && (
                  <button
                    type="button"
                    onClick={() => navigate('upcoming')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Upcoming</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Scheduled tasks ahead
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {upcomingCount > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#EFEAFF] dark:bg-slate-800 text-[#6D4AFF] dark:text-slate-300 tabular-nums">
                          {upcomingCount}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#8D90A6]" />
                    </div>
                  </button>
                )}

                {showTaskRolledOver && (
                  <button
                    type="button"
                    onClick={() => navigate('rolled_over')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center shrink-0">
                        <RotateCcw className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Rolled Over</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Pending items carried forward
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {rolledOverCount > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 tabular-nums">
                          {rolledOverCount}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#8D90A6]" />
                    </div>
                  </button>
                )}

                {showTaskCompleted && (
                  <button
                    type="button"
                    onClick={() => navigate('completed')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Completed</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Archive of finished tasks
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {completedCount > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 tabular-nums">
                          {completedCount}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#8D90A6]" />
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* PREFERENCES SECTION */}
          {showPreferencesGroup && (
            <div className="space-y-2.5">
              <p className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8D90A6] dark:text-slate-400">
                PREFERENCES
              </p>
              <div className="rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card divide-y divide-[#F1EEF9] dark:divide-slate-800/80 overflow-hidden">
                {showPrefAppearance && (
                  <div className="flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Dark appearance</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          {isDark ? 'Dark mode active' : 'Light lavender theme active'}
                        </p>
                      </div>
                    </div>
                    <TogglePill checked={isDark} onClick={onToggleTheme} label="Toggle dark mode" />
                  </div>
                )}

                {showPrefSound && (
                  <div className="flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Volume2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Tactile audio &amp; alarms</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          4x reminder chime on desktop &amp; mobile
                        </p>
                      </div>
                    </div>
                    <TogglePill
                      checked={!!currentProfile.soundEnabled}
                      onClick={onToggleSound}
                      label="Toggle tactile sound"
                    />
                  </div>
                )}

                {showPrefClock && (
                  <div className="flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Clock format</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Uses device timezone ({Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'})
                        </p>
                      </div>
                    </div>
                    <div className="flex p-0.5 rounded-xl bg-[#F7F5FC] dark:bg-slate-800 border border-[#ECE8F6] dark:border-slate-700 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTimeFormatChange('12h')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          (currentProfile.timeFormat || '12h') === '12h'
                            ? 'bg-white dark:bg-slate-700 text-[#6D4AFF] dark:text-[#A995FF] shadow-2xs'
                            : 'text-[#6E7187]'
                        }`}
                      >
                        12h
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTimeFormatChange('24h')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          currentProfile.timeFormat === '24h'
                            ? 'bg-white dark:bg-slate-700 text-[#6D4AFF] dark:text-[#A995FF] shadow-2xs'
                            : 'text-[#6E7187]'
                        }`}
                      >
                        24h
                      </button>
                    </div>
                  </div>
                )}

                {showPrefAlerts && (
                  <div className="flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Notifications status</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 capitalize truncate">
                          Browser permission: {notifPermission}
                        </p>
                      </div>
                    </div>
                    {notifPermission !== 'granted' ? (
                      <button
                        type="button"
                        onClick={handleRequestNotif}
                        className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold cursor-pointer shrink-0"
                      >
                        Enable
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendTestNotification}
                        className="px-3 py-1.5 rounded-xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] hover:bg-[#E4DCFF] text-xs font-bold cursor-pointer shrink-0"
                      >
                        {testNotifSent ? 'Sent' : 'Test 4x'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* PLANNING, ORGANIZE & DATA SECTIONS */}
        <div className="space-y-5">
          {showPlanningGroup && (
            <div className="space-y-2.5">
              <p className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8D90A6] dark:text-slate-400">
                PLANNING &amp; WORKSPACE
              </p>
              <div className="rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card divide-y divide-[#F1EEF9] dark:divide-slate-800/80 overflow-hidden">
                {showPlanPlanner && (onSelectView || onNavigateToPlanner) && (
                  <button
                    type="button"
                    onClick={() => navigate('calendar')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Planner &amp; Calendar</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Day, week, month &amp; timeline schedule
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}

                {showPlanNotes && onSelectView && (
                  <button
                    type="button"
                    onClick={() => navigate('notes')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <StickyNote className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Notes &amp; Scratchpad</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Quick notes and voice memos
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {notes.length > 0 && (
                        <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#EFEAFF] dark:bg-slate-800 text-[#6D4AFF] dark:text-slate-300 tabular-nums">
                          {notes.length}
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#8D90A6]" />
                    </div>
                  </button>
                )}

                {showPlanCategoriesAll && (onSelectView || onNavigateToCategories) && (
                  <button
                    type="button"
                    onClick={() => navigate('categories_all')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <FolderOpen className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">All Categories</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Browse task labels and colors
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#EFEAFF] dark:bg-slate-800 text-[#6D4AFF] dark:text-slate-300 tabular-nums">
                        {categories.length}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#8D90A6]" />
                    </div>
                  </button>
                )}

                {showPlanCategoriesCreate && onSelectView && (
                  <button
                    type="button"
                    onClick={() => navigate('categories_create')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Plus className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Create Category</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Add a new color-coded label
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}

                {showPlanCategoriesManage && onSelectView && (
                  <button
                    type="button"
                    onClick={() => navigate('categories_manage')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <SlidersHorizontal className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Manage Categories</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Edit or remove existing categories
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}

                {showPlanVault && (onSelectView || onNavigateToVault) && (
                  <button
                    type="button"
                    onClick={() => navigate('vault')}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Shield className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Document Vault</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          {currentProfile.documents?.length || 0} encrypted records stored
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}
              </div>
            </div>
          )}

          {showDataGroup && (
            <div className="space-y-2.5">
              <p className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8D90A6] dark:text-slate-400">
                DATA &amp; SYNC
              </p>
              <div className="rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card divide-y divide-[#F1EEF9] dark:divide-slate-800/80 overflow-hidden">
                {showDataCloud && (
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal?.()}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Cloud className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Backup &amp; cloud sync</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          {currentUser ? currentUser.email || 'Connected via Firestore' : 'Local browser storage'}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}

                {showDataExport && (
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Download className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Export JSON backup</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Download tasks, notes, and profile
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}

                {showDataRestore && (
                  <label className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#FAF9FE] dark:hover:bg-slate-800/30 transition-colors text-left cursor-pointer">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center shrink-0">
                        <Upload className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18183A] dark:text-white">Restore from JSON</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Import an existing AllSpace backup
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                  </label>
                )}

                {showDataReset && (
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="w-full flex items-center justify-between gap-3 p-4 hover:bg-red-50/60 dark:hover:bg-red-950/20 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center shrink-0">
                        <RotateCcw className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-red-600 dark:text-red-400">Reset workspace data</p>
                        <p className="text-xs text-[#6E7187] dark:text-slate-400 truncate">
                          Restore clean default workspace
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {!showTasksGroup && !showPreferencesGroup && !showPlanningGroup && !showDataGroup && (
        <div className="p-8 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card text-center">
          <p className="text-sm font-bold text-[#18183A] dark:text-white">
            No settings match &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-2 text-xs font-bold text-[#6D4AFF] hover:underline cursor-pointer"
          >
            Clear search
          </button>
        </div>
      )}

      {/* Creator Credit Footer */}
      <div className="pt-2 text-center text-[11px] text-[#8D90A6] dark:text-slate-500 font-medium">
        Created by{' '}
        <a
          href="https://www.linkedin.com/in/suhas-sridhara/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#18183A] dark:text-slate-400 font-semibold hover:text-[#6D4AFF] dark:hover:text-[#A995FF] transition-colors"
        >
          Suhas Sridhara
        </a>
      </div>
    </div>
  );
};

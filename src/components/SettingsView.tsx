import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Bell,
  Clock,
  Database,
  Cloud,
  Check,
  RotateCcw,
  Download,
  Upload,
  Shield,
  Settings as SettingsIcon,
  LogOut,
} from 'lucide-react';
import { UserProfile } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { NotificationService } from '../utils/notifications';
import { soundFx } from '../utils/audio';
import { Storage } from '../utils/storage';

interface SettingsViewProps {
  currentProfile: UserProfile;
  currentUser?: FirebaseUser | null;
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onReloadAllData: () => void;
  onOpenAuthModal?: () => void;
  onLogout?: () => void;
  isEmbeddedInAccount?: boolean;
}

const TIME_ZONE_OPTIONS = [
  { value: 'local', label: 'Local Device Time' },
  { value: 'Asia/Kolkata', label: 'India Standard Time (IST, UTC+5:30)' },
  { value: 'America/New_York', label: 'US Eastern Time (ET, UTC-5/4)' },
  { value: 'America/Los_Angeles', label: 'US Pacific Time (PT, UTC-8/7)' },
  { value: 'America/Chicago', label: 'US Central Time (CT, UTC-6/5)' },
  { value: 'Europe/London', label: 'UK London (GMT/BST, UTC+0/1)' },
  { value: 'Europe/Berlin', label: 'Central European (CET, UTC+1/2)' },
  { value: 'Asia/Dubai', label: 'Gulf Standard Time (GST, UTC+4)' },
  { value: 'Asia/Singapore', label: 'Singapore Standard Time (SGT, UTC+8)' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST, UTC+9)' },
  { value: 'Australia/Sydney', label: 'Sydney Standard Time (AEST, UTC+10)' },
  { value: 'UTC', label: 'Universal Coordinated Time (UTC)' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentProfile,
  currentUser,
  onUpdateCurrentProfile,
  onToggleTheme,
  onToggleSound,
  onReloadAllData,
  onOpenAuthModal,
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

  const handleRequestNotif = async () => {
    const perm = await NotificationService.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      NotificationService.sendNotification('Notifications Enabled', {
        body: 'You will now receive reminder alerts for your tasks and habits.',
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
    if (window.confirm('Are you sure you want to reset all tasks and categories to the clean initial demo state?')) {
      Storage.resetToDemo();
      onReloadAllData();
    }
  };

  const handleTimeZoneChange = (tz: string) => {
    const updated = {
      ...currentProfile,
      timeZone: tz,
    };
    onUpdateCurrentProfile(updated);
    setSaveBanner(true);
    setTimeout(() => setSaveBanner(false), 2500);
  };

  const handleTimeFormatChange = (fmt: '12h' | '24h') => {
    const updated = {
      ...currentProfile,
      timeFormat: fmt,
    };
    onUpdateCurrentProfile(updated);
    setSaveBanner(true);
    setTimeout(() => setSaveBanner(false), 2500);
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Standalone Header (only shown if NOT embedded in Account) */}
      {!isEmbeddedInAccount && (
        <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center font-bold">
              <SettingsIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Application Settings
              </h2>
              <p className="text-[11px] text-slate-400">
                Configure appearance, notification preferences, timezone, and data backups.
              </p>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      )}

      {/* Save Toast */}
      {saveBanner && (
        <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 animate-in fade-in">
          <Check className="w-3.5 h-3.5 text-emerald-600" />
          Preferences updated
        </div>
      )}

      {/* iOS Settings Grouped Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Group 1: Appearance & Sound */}
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Appearance & Sound
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {/* Color Theme */}
            <div className="flex items-center justify-between p-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                  {isDark ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Color Theme</p>
                  <p className="text-[11px] text-slate-400">
                    {isDark ? 'Dark Mode' : 'Light Mode'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all cursor-pointer shrink-0"
              >
                {isDark ? 'Switch to Light' : 'Switch to Dark'}
              </button>
            </div>

            {/* Tactile Sound */}
            <div className="flex items-center justify-between p-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-[#007AFF] flex items-center justify-center shrink-0">
                  {currentProfile.soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Tactile Audio</p>
                  <p className="text-[11px] text-slate-400">
                    Chimes on completion
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleSound}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  currentProfile.soundEnabled
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {currentProfile.soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>
          </div>
        </div>

        {/* Group 2: Notifications */}
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800/80">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Desktop Notifications
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {/* Permission row */}
            <div className="flex items-center justify-between p-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                  <Bell className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Alerts Permission</p>
                  <p className="text-[11px] text-slate-400 capitalize">
                    Status: {notifPermission}
                  </p>
                </div>
              </div>

              {notifPermission !== 'granted' ? (
                <button
                  type="button"
                  onClick={handleRequestNotif}
                  className="px-3 py-1.5 rounded-xl bg-[#007AFF] hover:bg-[#0066d6] text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
                >
                  Enable
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSendTestNotification}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer shrink-0"
                >
                  {testNotifSent ? 'Sent' : 'Test Alert'}
                </button>
              )}
            </div>

            <div className="p-3 bg-blue-500/5 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
              <span>Background reminders trigger seamlessly before task deadlines.</span>
            </div>
          </div>
        </div>

        {/* Group 3: Timezone & Format */}
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800/80">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Time & Localization
              </span>
            </div>

            <div className="p-3.5 space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Display Timezone
                </label>
                <select
                  value={currentProfile.timeZone || 'local'}
                  onChange={(e) => handleTimeZoneChange(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#007AFF] cursor-pointer"
                >
                  {TIME_ZONE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Clock Format
                </label>
                <div className="flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                  <button
                    type="button"
                    onClick={() => handleTimeFormatChange('12h')}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold text-center transition-all cursor-pointer ${
                      (currentProfile.timeFormat || '12h') === '12h'
                        ? 'bg-white dark:bg-slate-700 text-[#007AFF] dark:text-[#0A84FF] shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    12-Hour (AM/PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTimeFormatChange('24h')}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold text-center transition-all cursor-pointer ${
                      currentProfile.timeFormat === '24h'
                        ? 'bg-white dark:bg-slate-700 text-[#007AFF] dark:text-[#0A84FF] shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    24-Hour (23:59)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Group 4: Cloud & Sync */}
        <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800/80">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Cloud Storage & Sync
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              <div className="flex items-center justify-between gap-3 p-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                    <Cloud className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {currentUser ? 'Cloud Account' : 'Local Storage'}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {currentUser ? currentUser.email : 'Saved on this browser'}
                    </p>
                  </div>
                </div>

                {onOpenAuthModal && (
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="px-3 py-1.5 rounded-xl bg-[#007AFF]/10 text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#007AFF]/20 text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {currentUser ? 'Manage' : 'Connect'}
                  </button>
                )}
              </div>

              <div className="p-3 bg-emerald-500/5 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Real-time persistence enabled via Firestore.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Group 5: Data Backup & Management */}
      <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Data Backup & Restore
          </span>
          <Database className="w-3.5 h-3.5 text-slate-400" />
        </div>

        <div className="p-4 space-y-3">
          {importStatus && (
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300 text-xs font-medium flex items-center gap-2 animate-in fade-in">
              <Check className="w-3.5 h-3.5 text-blue-600" />
              <span>{importStatus}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#007AFF]" />
              <span>Export Backup</span>
            </button>

            <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-emerald-500" />
              <span>Restore JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleResetDemo}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

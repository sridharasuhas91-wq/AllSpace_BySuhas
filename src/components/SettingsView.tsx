import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Bell,
  Download,
  Upload,
  RotateCcw,
  Shield,
  Cloud,
  Globe,
  Clock,
  Check,
  Sparkles,
  AlertCircle,
  Database,
  RefreshCw,
  LogOut,
  Smartphone,
} from 'lucide-react';
import { UserProfile } from '../types';
import { Storage } from '../utils/storage';
import { NotificationService } from '../utils/notifications';
import { soundFx } from '../utils/audio';
import { User as FirebaseUser } from 'firebase/auth';
import { TIME_ZONE_OPTIONS } from './LiveClock';

interface SettingsViewProps {
  currentProfile: UserProfile;
  currentUser: FirebaseUser | null;
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onReloadAllData: () => void;
  onOpenAuthModal: () => void;
  onLogout?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentProfile,
  currentUser,
  onUpdateCurrentProfile,
  onToggleTheme,
  onToggleSound,
  onReloadAllData,
  onOpenAuthModal,
  onLogout,
}) => {
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    NotificationService.getPermissionStatus()
  );
  const [testNotifSent, setTestNotifSent] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [saveBanner, setSaveBanner] = useState(false);

  const isDark = currentProfile.theme === 'dark';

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
    NotificationService.sendNotification('🔔 Productivity Alert', {
      body: 'This is a test notification from your workspace.',
    });
    if (currentProfile.soundEnabled) {
      soundFx.playCompletionSound();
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
      {/* Header */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] flex items-center justify-center font-bold">
            <SettingsIcon className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Application Settings
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Configure appearance, notification preferences, live clock timezone, and data backups.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {saveBanner && (
            <div className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold flex items-center gap-1 animate-in zoom-in-95">
              <Check className="w-3.5 h-3.5" />
              Preferences Saved
            </div>
          )}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Appearance & Sound Settings */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-[#3D75DE]" />
            <span>Appearance & Sound</span>
          </h3>

          <div className="space-y-3">
            {/* Dark / Light Mode */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 shadow-2xs">
                  {isDark ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Color Theme</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Currently set to {isDark ? 'Dark Mode' : 'Light Mode'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:border-[#3D75DE] transition-all cursor-pointer shadow-2xs"
              >
                Toggle {isDark ? 'Light' : 'Dark'}
              </button>
            </div>

            {/* Audio Effects */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 shadow-2xs">
                  {currentProfile.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Tactile Sound Effects</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Play audio chimes on task completion and habit streaks
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleSound}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs border ${
                  currentProfile.soundEnabled
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-700 text-slate-500 border-slate-200 dark:border-slate-600'
                }`}
              >
                {currentProfile.soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>
          </div>
        </div>

        {/* Notifications & Reminders */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 text-[#3D75DE]" />
            <span>Desktop & Push Notifications</span>
          </h3>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Notification Permission</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Status: <span className="font-semibold capitalize text-slate-700 dark:text-slate-300">{notifPermission}</span>
                </p>
              </div>

              {notifPermission !== 'granted' ? (
                <button
                  type="button"
                  onClick={handleRequestNotif}
                  className="px-3 py-1.5 rounded-xl bg-[#3D75DE] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Enable
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSendTestNotification}
                  className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                >
                  {testNotifSent ? 'Sent!' : 'Test Alert'}
                </button>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 text-[11px] text-blue-800 dark:text-blue-300 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#3D75DE] shrink-0 mt-0.5" />
              <span>
                Task reminders and rolled-over alerts run continuously in the background using precise web workers.
              </span>
            </div>
          </div>
        </div>

        {/* Live Clock & Time Zone Preferences */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#3D75DE]" />
            <span>Time & Localization</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Display Timezone
              </label>
              <select
                value={currentProfile.timeZone || 'local'}
                onChange={(e) => handleTimeZoneChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3D75DE]"
              >
                {TIME_ZONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Time Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleTimeFormatChange('12h')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    (currentProfile.timeFormat || '12h') === '12h'
                      ? 'bg-[#3D75DE] text-white border-[#3D75DE] shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  12-Hour (09:30 AM)
                </button>
                <button
                  type="button"
                  onClick={() => handleTimeFormatChange('24h')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    currentProfile.timeFormat === '24h'
                      ? 'bg-[#3D75DE] text-white border-[#3D75DE] shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  24-Hour (09:30)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cloud Sync & Real-time Database */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
            <Cloud className="w-3.5 h-3.5 text-[#3D75DE]" />
            <span>Cloud Sync & Firebase</span>
          </h3>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {currentUser ? 'Cloud Account Active' : 'Local Storage Mode'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {currentUser ? currentUser.email : 'Data saved on this device'}
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenAuthModal}
                className="px-3 py-1.5 rounded-xl bg-[#3D75DE] hover:bg-blue-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                {currentUser ? 'Manage Cloud' : 'Connect Cloud'}
              </button>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-500" />
              <span>Real-time bidirectional sync enabled with Firestore</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full Data Backup & Storage Management */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-[#3D75DE]" />
          <span>Data Backup & Restore</span>
        </h3>

        {importStatus && (
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <Check className="w-3.5 h-3.5 text-blue-600" />
            <span>{importStatus}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer shadow-2xs"
          >
            <Download className="w-4 h-4 text-[#3D75DE]" />
            <span>Export Full Backup</span>
          </button>

          <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer shadow-2xs">
            <Upload className="w-4 h-4 text-emerald-500" />
            <span>Restore From File</span>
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
            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-xs font-bold transition-all cursor-pointer shadow-2xs"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};

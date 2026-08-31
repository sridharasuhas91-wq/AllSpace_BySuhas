import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Home,
  Building,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Bell,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Check,
  Shield,
  Camera,
  Save,
  Users,
  Cloud,
  LogOut,
  Globe,
  Clock,
} from 'lucide-react';
import { UserProfile } from '../types';
import { Storage } from '../utils/storage';
import { NotificationService } from '../utils/notifications';
import { User as FirebaseUser } from 'firebase/auth';
import { TIME_ZONE_OPTIONS } from './LiveClock';

interface ProfileViewProps {
  currentProfile: UserProfile;
  currentUser: FirebaseUser | null;
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onReloadAllData: () => void;
  onOpenAuthModal: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentProfile,
  currentUser,
  onUpdateCurrentProfile,
  onToggleTheme,
  onToggleSound,
  onReloadAllData,
  onOpenAuthModal,
}) => {
  // Form fields for single account
  const [name, setName] = useState(currentProfile.name);
  const [email, setEmail] = useState(currentProfile.email);
  const [phone, setPhone] = useState(currentProfile.phone);
  const [residentialAddress, setResidentialAddress] = useState(currentProfile.residentialAddress);
  const [officeAddress, setOfficeAddress] = useState(currentProfile.officeAddress);
  const [avatarUrl, setAvatarUrl] = useState(currentProfile.avatarUrl || '');
  const [isSavedBanner, setIsSavedBanner] = useState(false);

  // Import feedback
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCurrentProfile({
      ...currentProfile,
      name: name.trim() || 'Suhas Sridhara',
      email: email.trim(),
      phone: phone.trim(),
      residentialAddress: residentialAddress.trim(),
      officeAddress: officeAddress.trim(),
      avatarUrl: avatarUrl.trim() || undefined,
    });
    setIsSavedBanner(true);
    setTimeout(() => setIsSavedBanner(false), 3000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleExportBackup = () => {
    const json = Storage.exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productivity-tasks-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      const success = Storage.importFullBackup(content);
      if (success) {
        setImportStatus('Backup restored successfully!');
        onReloadAllData();
      } else {
        setImportStatus('Failed to parse backup JSON file.');
      }
      setTimeout(() => setImportStatus(null), 4000);
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    if (window.confirm('Reset all tasks and data back to initial clean state?')) {
      Storage.resetToDemo();
      onReloadAllData();
    }
  };

  const isDark = currentProfile.theme === 'dark';

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-5 h-5 text-[#3D75DE]" />
            <span>Account & Settings</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your personal profile, addresses, theme preferences, and data backup.
          </p>
        </div>

        {isSavedBanner && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5 animate-in zoom-in-95">
            <Check className="w-4 h-4" />
            Changes Saved!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Personal Details Form */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Personal Information
            </h3>

            {/* Profile Avatar & Name Header */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="relative group">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#3D75DE] to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md overflow-hidden ring-4 ring-slate-100 dark:ring-slate-800">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    name.charAt(0).toUpperCase()
                  )}
                </div>
                <label className="absolute inset-0 bg-black/40 rounded-3xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[10px] font-semibold cursor-pointer transition-opacity">
                  <Camera className="w-5 h-5 mb-0.5" />
                  Change
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex-1 w-full space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-bold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3D75DE]"
                  />
                </div>
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sridharasuhas91@gmail.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 12345"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Residential Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-slate-400" />
                Residential Address
              </label>
              <textarea
                rows={2}
                value={residentialAddress}
                onChange={(e) => setResidentialAddress(e.target.value)}
                placeholder="House / Apartment #, Street, City, State, PIN code"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
              />
            </div>

            {/* Office Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                Office / Work Address
              </label>
              <textarea
                rows={2}
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                placeholder="Building / Floor, Tech Park, Office City, PIN code"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs sm:text-sm font-bold shadow-sm shadow-[#3D75DE]/30 active:scale-95 transition-all"
              >
                <Save className="w-4 h-4" />
                Save Profile
              </button>
            </div>
          </form>
        </div>

        {/* Right 1 Col: Preferences, Backup & Sync */}
        <div className="space-y-6">
          {/* Cloud Account & Cross-Device Sync */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cloud className="w-4 h-4 text-emerald-600" />
                <span>Cross-Device Cloud Sync</span>
              </h3>
              {currentUser && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold tracking-wider">
                  ACTIVE
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentUser
                ? `Logged in as ${currentUser.email || currentUser.phoneNumber || 'Authenticated User'}. Tasks sync instantly across Netlify, mobile, and desktop.`
                : 'Log in with your Google account or email to sync your tasks, vault, and categories across all your devices.'}
            </p>

            <button
              onClick={onOpenAuthModal}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                currentUser
                  ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
              }`}
            >
              <Cloud className="w-4 h-4" />
              <span>{currentUser ? 'Manage Cloud Account' : 'Connect / Sign In'}</span>
            </button>
          </div>

          {/* App Preferences */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">App Preferences</h3>

            {/* Theme Toggle (inside Profile) */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2.5">
                {isDark ? (
                  <Moon className="w-4 h-4 text-indigo-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Theme Mode</p>
                  <p className="text-[11px] text-slate-400">
                    Theme: <span className="font-bold text-[#00A86B]">Emerald / Slate</span>
                  </p>
                </div>
              </div>
              <button
                onClick={onToggleTheme}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-xs hover:bg-slate-100"
              >
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>

            {/* Sound Toggle */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2.5">
                {currentProfile.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-500" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Audio Feedback
                  </p>
                  <p className="text-[11px] text-slate-400">Success chimes & reminder beeps</p>
                </div>
              </div>
              <button
                onClick={onToggleSound}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                  currentProfile.soundEnabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-100 text-slate-500 border-slate-300 dark:bg-slate-800 dark:border-slate-700'
                }`}
              >
                {currentProfile.soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>

            {/* Timezone Selector */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Application Time Zone
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Used for live clock, daily brief & task schedules
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-1">
                <select
                  id="select-profile-timezone"
                  value={currentProfile.timeZone || 'local'}
                  onChange={(e) => {
                    onUpdateCurrentProfile({
                      ...currentProfile,
                      timeZone: e.target.value,
                    });
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-emerald-500 shadow-2xs"
                >
                  {TIME_ZONE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} ({opt.short} {opt.offset}) — {opt.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notifications */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#3D75DE]" />
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Device Notifications
                  </p>
                  <p className="text-[11px] text-slate-400">Desktop & mobile browser alerts</p>
                </div>
              </div>
              <button
                onClick={async () => {
                  await NotificationService.requestPermission();
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#3D75DE] dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold"
              >
                {NotificationService.getPermissionStatus() === 'granted' ? 'Allowed' : 'Enable'}
              </button>
            </div>
          </div>

          {/* Backup, Standalone Share & Data Transfer */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Data Backup & Export
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Export all tasks and document vault data as an offline JSON archive.
              </p>
            </div>

            {importStatus && (
              <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-bold">
                {importStatus}
              </div>
            )}

            <div className="space-y-2">
              <button
                onClick={handleExportBackup}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-[#3D75DE]" />
                Export Backup (JSON)
              </button>

              <label className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-purple-500" />
                Import Backup (JSON)
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>

              <button
                onClick={handleResetDemo}
                className="w-full py-2 px-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold text-red-600 dark:text-red-400 flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Clean Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

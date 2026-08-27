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
} from 'lucide-react';
import { UserProfile } from '../types';
import { Storage } from '../utils/storage';
import { NotificationService } from '../utils/notifications';

interface ProfileViewProps {
  currentProfile: UserProfile;
  allProfiles: UserProfile[];
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onSelectProfile: (profileId: string) => void;
  onAddNewProfile: (newProfile: UserProfile) => void;
  onDeleteProfile: (profileId: string) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onReloadAllData: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentProfile,
  allProfiles,
  onUpdateCurrentProfile,
  onSelectProfile,
  onAddNewProfile,
  onDeleteProfile,
  onToggleTheme,
  onToggleSound,
  onReloadAllData,
}) => {
  // Form fields for active profile
  const [name, setName] = useState(currentProfile.name);
  const [email, setEmail] = useState(currentProfile.email);
  const [phone, setPhone] = useState(currentProfile.phone);
  const [residentialAddress, setResidentialAddress] = useState(currentProfile.residentialAddress);
  const [officeAddress, setOfficeAddress] = useState(currentProfile.officeAddress);
  const [avatarUrl, setAvatarUrl] = useState(currentProfile.avatarUrl || '');
  const [isSavedBanner, setIsSavedBanner] = useState(false);

  // New profile creation modal state
  const [showAddProfileModal, setShowAddProfileModal] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileEmail, setNewProfileEmail] = useState('');

  // Import feedback
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCurrentProfile({
      ...currentProfile,
      name: name.trim() || 'User',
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

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;

    const newProf: UserProfile = {
      id: `profile-${Date.now()}`,
      name: newProfileName.trim(),
      email: newProfileEmail.trim() || '',
      phone: '',
      residentialAddress: '',
      officeAddress: '',
      theme: 'light',
      soundEnabled: true,
      notificationsEnabled: true,
      documents: [],
      createdAt: new Date().toISOString(),
    };

    onAddNewProfile(newProf);
    setShowAddProfileModal(false);
    setNewProfileName('');
    setNewProfileEmail('');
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
    if (window.confirm('Reset all tasks and profiles back to initial sample state?')) {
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
            <span>Profile & Account Settings</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Personalize contact info, addresses, theme preferences, and multi-user profiles.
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
                  placeholder="name@example.com"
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

          {/* Multi-Profile Switcher & Management */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#3D75DE]" />
                  Multi-User Profiles
                </h3>
                <p className="text-xs text-slate-400">
                  Switch between distinct accounts or create separate workspaces.
                </p>
              </div>
              <button
                onClick={() => setShowAddProfileModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-[#3D75DE]"
              >
                <Plus className="w-3.5 h-3.5" />
                New Profile
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allProfiles.map((p) => {
                const isActive = p.id === currentProfile.id;
                return (
                  <div
                    key={p.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                      isActive
                        ? 'border-[#3D75DE] bg-blue-50/50 dark:bg-blue-950/30 ring-2 ring-[#3D75DE]/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div
                      className="flex items-center gap-3 cursor-pointer flex-1"
                      onClick={() => onSelectProfile(p.id)}
                    >
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#3D75DE] to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                        {p.avatarUrl ? (
                          <img
                            src={p.avatarUrl}
                            alt={p.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          p.name.charAt(0)
                        )}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {p.email || 'No email set'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isActive ? (
                        <span className="px-2 py-0.5 rounded-md bg-[#3D75DE] text-white text-[10px] font-extrabold">
                          Active
                        </span>
                      ) : (
                        <button
                          onClick={() => onSelectProfile(p.id)}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold hover:bg-slate-200"
                        >
                          Switch
                        </button>
                      )}

                      {allProfiles.length > 1 && !isActive && (
                        <button
                          onClick={() => onDeleteProfile(p.id)}
                          className="text-slate-400 hover:text-red-500 p-1"
                          title="Delete Profile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Preferences, Backup & Sync */}
        <div className="space-y-6">
          {/* App Preferences */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">App Preferences</h3>

            {/* Theme Toggle (inside Profile as explicitly required!) */}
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
                    Primary: <span className="font-mono font-bold text-[#3D75DE]">#3D75DE</span>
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

            {/* Notifications */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#3D75DE]" />
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Reminders Alert
                  </p>
                  <p className="text-[11px] text-slate-400">Desktop & mobile notifications</p>
                </div>
              </div>
              <button
                onClick={async () => {
                  await NotificationService.requestPermission();
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#3D75DE] dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold"
              >
                {NotificationService.getPermissionStatus() === 'granted' ? 'Allowed' : 'Request'}
              </button>
            </div>
          </div>

          {/* Backup, Standalone Share & Data Transfer */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Backup & Shareability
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
                Reset Sample Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add New Profile Modal */}
      {showAddProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Create New User Profile
            </h3>
            <p className="text-xs text-slate-400">
              Create an isolated profile for work, freelance, or personal life with separate tasks and document vault.
            </p>

            <form onSubmit={handleCreateProfile} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Profile Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="e.g. Freelance Client, Personal Life"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-bold border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={newProfileEmail}
                  onChange={(e) => setNewProfileEmail(e.target.value)}
                  placeholder="profile@domain.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddProfileModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newProfileName.trim()}
                  className="px-5 py-2 rounded-xl bg-[#3D75DE] text-white text-xs font-bold shadow-xs"
                >
                  Create Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

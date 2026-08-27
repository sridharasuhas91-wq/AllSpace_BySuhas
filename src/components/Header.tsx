import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Search,
  Plus,
  Command,
  User,
  Shield,
  CheckCircle2,
  AlertCircle,
  Menu,
} from 'lucide-react';
import { UserProfile } from '../types';
import { NotificationService } from '../utils/notifications';

interface HeaderProps {
  currentProfile: UserProfile;
  allProfiles: UserProfile[];
  onSelectProfile: (id: string) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenQuickAdd: () => void;
  onOpenShortcuts: () => void;
  onOpenMobileMenu: () => void;
  onNavigateToProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentProfile,
  allProfiles,
  onSelectProfile,
  onToggleTheme,
  onToggleSound,
  searchQuery,
  onSearchChange,
  onOpenQuickAdd,
  onOpenShortcuts,
  onOpenMobileMenu,
  onNavigateToProfile,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    NotificationService.getPermissionStatus()
  );

  const handleRequestNotif = async () => {
    const perm = await NotificationService.requestPermission();
    setNotifPermission(perm);
  };

  const isDark = currentProfile.theme === 'dark';

  return (
    <header className="sticky top-0 z-30 w-full border-b transition-colors bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-slate-200 dark:border-slate-800 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-14 flex items-center justify-between gap-2.5">
        {/* Left side: Mobile menu toggle + Logo */}
        <div className="flex items-center gap-2.5">
          <button
            id="btn-mobile-menu"
            onClick={onOpenMobileMenu}
            className="md:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 cursor-pointer select-none" onClick={onNavigateToProfile}>
            <div className="w-8 h-8 rounded-lg bg-[#3D75DE] flex items-center justify-center text-white shadow-xs shadow-[#3D75DE]/25">
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white">
                  Productivity Tasks
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.2 text-[10px] font-semibold bg-[#3D75DE]/10 text-[#3D75DE] dark:bg-[#3D75DE]/20 dark:text-blue-400 rounded">
                  v2.0
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-md hidden sm:block">
          <div className="relative group">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-[#3D75DE] transition-colors" />
            <input
              id="header-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks, categories, documents... (Press '/' to focus)"
              className="w-full pl-8 pr-10 py-1.5 text-xs rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 border border-transparent focus:border-[#3D75DE] focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-all"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border border-slate-300 dark:border-slate-600 hidden md:inline-block">
              /
            </kbd>
          </div>
        </div>

        {/* Right side: Quick Add + Sound + Theme + Notifications + User Avatar */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Quick Add Button */}
          <button
            id="btn-quick-add-header"
            onClick={onOpenQuickAdd}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-semibold shadow-xs active:scale-95 transition-all"
            title="Create Task (N)"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">New Task</span>
          </button>

          {/* Notifications Permission status toggle */}
          {notifPermission !== 'granted' ? (
            <button
              id="btn-request-notifications"
              onClick={handleRequestNotif}
              className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
              title="Enable Browser Notifications for Reminders"
            >
              <AlertCircle className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              id="btn-notifications-enabled"
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Notifications Active"
            >
              <Bell className="w-3.5 h-3.5 text-[#3D75DE]" />
            </button>
          )}

          {/* Sound toggle */}
          <button
            id="btn-toggle-sound"
            onClick={onToggleSound}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={currentProfile.soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
          >
            {currentProfile.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {/* Theme toggle */}
          <button
            id="btn-toggle-theme"
            onClick={onToggleTheme}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Keyboard shortcuts helper */}
          <button
            id="btn-shortcuts-modal"
            onClick={onOpenShortcuts}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Keyboard Shortcuts (?)"
          >
            <Command className="w-3.5 h-3.5" />
          </button>

          {/* Profile Switcher Dropdown */}
          <div className="relative">
            <button
              id="btn-profile-dropdown"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-expanded={profileDropdownOpen}
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#3D75DE] to-indigo-500 text-white flex items-center justify-center font-bold text-[11px] ring-1 ring-white dark:ring-slate-900 overflow-hidden">
                {currentProfile.avatarUrl ? (
                  <img
                    src={currentProfile.avatarUrl}
                    alt={currentProfile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  currentProfile.name.charAt(0).toUpperCase()
                )}
              </div>
              <span className="hidden md:inline text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[90px] truncate">
                {currentProfile.name}
              </span>
            </button>

            {/* Profile Dropdown Menu */}
            {profileDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setProfileDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Active Account</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {currentProfile.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {currentProfile.email || 'No email set'}
                    </p>
                  </div>

                  <div className="py-1">
                    <p className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Switch Profile
                    </p>
                    {allProfiles.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          onSelectProfile(p.id);
                          setProfileDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors ${
                          p.id === currentProfile.id
                            ? 'text-[#3D75DE] font-bold bg-[#3D75DE]/5 dark:bg-[#3D75DE]/10'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold">
                            {p.name.charAt(0)}
                          </div>
                          <span>{p.name}</span>
                        </div>
                        {p.id === currentProfile.id && (
                          <span className="w-2 h-2 rounded-full bg-[#3D75DE]"></span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-700 pt-1 mt-1">
                    <button
                      onClick={() => {
                        onNavigateToProfile();
                        setProfileDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                    >
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      Manage Profile & Document Vault
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

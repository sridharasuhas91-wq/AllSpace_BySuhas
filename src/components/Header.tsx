import React, { useState } from 'react';
import {
  Bell,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Plus,
  AlertCircle,
  Menu,
  Cloud,
  CloudCheck,
} from 'lucide-react';
import { UserProfile } from '../types';
import { NotificationService } from '../utils/notifications';
import { LiveClock } from './LiveClock';
import { User } from 'firebase/auth';

interface HeaderProps {
  currentProfile: UserProfile;
  currentUser: User | null;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onChangeTimeZone?: (tz: string) => void;
  onOpenQuickAdd: () => void;
  onOpenMobileMenu?: () => void;
  onNavigateToProfile: () => void;
  onOpenAuthModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentProfile,
  currentUser,
  onToggleTheme,
  onToggleSound,
  onChangeTimeZone,
  onOpenQuickAdd,
  onOpenMobileMenu,
  onNavigateToProfile,
  onOpenAuthModal,
}) => {
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    NotificationService.getPermissionStatus()
  );

  const handleRequestNotif = async () => {
    const perm = await NotificationService.requestPermission();
    setNotifPermission(perm);
  };

  const isDark = currentProfile.theme === 'dark';

  // Calculate initials (e.g. Suhas Sridhara -> SS)
  const initials = currentProfile.name
    .split(' ')
    .map((n) => n.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'SS';

  return (
    <header className="sticky top-0 z-30 w-full border-b transition-colors bg-[#FAFBFA]/90 dark:bg-[#0D1117]/90 backdrop-blur-md border-slate-200/80 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Left side: Brand Icon & Title */}
        <div className="flex items-center gap-2.5">
          {onOpenMobileMenu && (
            <button
              id="btn-mobile-menu"
              onClick={onOpenMobileMenu}
              className="md:hidden p-1.5 -ml-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <div
            className="flex items-center gap-2 cursor-pointer select-none group"
            onClick={onNavigateToProfile}
            title="Account & Settings"
          >
            {/* Green Square Logo with 'P' for Planora */}
            <div className="w-7 h-7 rounded-md bg-[#00A86B] flex items-center justify-center text-white font-bold text-sm shadow-xs group-hover:bg-[#008f5b] transition-colors">
              P
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="font-bold text-slate-900 dark:text-white tracking-tight text-sm">
                Planora
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 uppercase tracking-wider hidden sm:inline font-mono">
                PRODUCTIVITY / v1.0
              </span>
            </div>
          </div>
        </div>

        {/* Right side: Live Clock + Cloud Sync + Theme + Avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Cloud Sync Status Button */}
          <button
            id="btn-cloud-sync-status"
            onClick={onOpenAuthModal}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono transition-all border ${
              currentUser
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
            title={currentUser ? `Cloud Sync Active (${currentUser.email || 'Phone/Online'})` : 'Sign in to sync across devices'}
          >
            <Cloud className={`w-3.5 h-3.5 ${currentUser ? 'text-emerald-600 dark:text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
            <span className="hidden sm:inline font-semibold text-[11px]">
              {currentUser ? 'SYNCED' : 'SYNC DEVICES'}
            </span>
          </button>

          {/* Live Continuous Running Clock with Date (Timezone configured in Profile) */}
          <LiveClock
            timeZone={currentProfile.timeZone || 'local'}
            selectable={false}
            showSyncedIndicator={false}
          />

          {/* Minimal Icon Controls */}
          <div className="flex items-center gap-1 pl-1 border-l border-slate-200/80 dark:border-slate-800">
            {/* Notifications permission request */}
            {notifPermission !== 'granted' && (
              <button
                id="btn-request-notifications"
                onClick={handleRequestNotif}
                className="p-1 rounded text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                title="Enable Desktop & Mobile Notifications"
              >
                <AlertCircle className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Sound toggle */}
            <button
              id="btn-toggle-sound"
              onClick={onToggleSound}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              title={currentProfile.soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
            >
              {currentProfile.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
              )}
            </button>

            {/* Theme toggle */}
            <button
              id="btn-toggle-theme"
              onClick={onToggleTheme}
              className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Clean User Initials Avatar (matching 'KV' badge in screenshot) */}
          <button
            id="btn-profile-header"
            onClick={onNavigateToProfile}
            className="w-7 h-7 rounded-full border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 flex items-center justify-center font-mono font-bold text-[10px] text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 transition-all ml-0.5"
            title={`${currentProfile.name} · Profile & Settings`}
          >
            {currentProfile.avatarUrl ? (
              <img
                src={currentProfile.avatarUrl}
                alt={currentProfile.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              initials
            )}
          </button>
        </div>
      </div>
    </header>
  );
};


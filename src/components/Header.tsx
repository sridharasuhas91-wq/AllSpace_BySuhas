import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  AlertCircle,
  Menu,
  Clock,
  Flame,
  StickyNote,
  Calendar,
  ChevronDown,
  User as UserIcon,
  Settings,
  LogOut,
  FolderOpen,
  CheckCircle2,
} from 'lucide-react';
import { ActiveView, UserProfile } from '../types';
import { NotificationService } from '../utils/notifications';
import { LiveClock } from './LiveClock';
import { User } from 'firebase/auth';

interface HeaderProps {
  currentProfile: UserProfile;
  currentUser: User | null;
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  pendingTasksCount?: number;
  notesCount?: number;
  habitsCount?: number;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onChangeTimeZone?: (tz: string) => void;
  onOpenQuickAdd: () => void;
  onOpenMobileMenu?: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToProfile: () => void;
  onOpenAuthModal: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentProfile,
  currentUser,
  activeView,
  onSelectView,
  pendingTasksCount = 0,
  notesCount = 0,
  habitsCount = 0,
  onToggleTheme,
  onToggleSound,
  onChangeTimeZone,
  onOpenQuickAdd,
  onOpenMobileMenu,
  onNavigateToDashboard,
  onNavigateToProfile,
  onOpenAuthModal,
  onLogout,
}) => {
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    NotificationService.getPermissionStatus()
  );
  const [navDropdownOpen, setNavDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        navDropdownRef.current &&
        !navDropdownRef.current.contains(event.target as Node)
      ) {
        setNavDropdownOpen(false);
      }
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRequestNotif = async () => {
    const perm = await NotificationService.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      NotificationService.sendNotification('Notifications Activated', {
        body: 'AllSpace will alert you when tasks or habits are scheduled!',
      });
    }
  };

  const isDark = currentProfile.theme === 'dark';

  // Calculate initials (e.g. Suhas Sridhara -> SS)
  const initials =
    currentProfile.name
      .split(' ')
      .map((n) => n.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'SS';

  return (
    <header className="sticky top-0 z-30 w-full border-b transition-colors bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-slate-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
        {/* Left side: Brand Title Link & Mobile Drawer Icon */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenMobileMenu && (
            <button
              id="btn-mobile-menu"
              onClick={onOpenMobileMenu}
              className="md:hidden p-1.5 -ml-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Hyperlinked AllSpace pointing to Dashboard */}
          <button
            id="brand-allspace-link"
            type="button"
            onClick={onNavigateToDashboard || onNavigateToProfile}
            className="flex items-center gap-2 select-none group text-left cursor-pointer transition-transform active:scale-95"
            title="Go to Dashboard"
          >
            <div className="w-7 h-7 rounded-lg bg-[#007AFF] text-white flex items-center justify-center font-black text-xs shadow-2xs">
              A
            </div>
            <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base sm:text-lg group-hover:text-[#007AFF] dark:group-hover:text-[#0A84FF] transition-colors">
              AllSpace
            </span>
          </button>
        </div>

        {/* Center: Live Digital Clock & Timezone Selector */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <LiveClock
            userTimeZone={currentProfile.timeZone}
            onChangeTimeZone={onChangeTimeZone}
          />
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Audio Sound Toggle */}
          <button
            id="btn-toggle-sound"
            type="button"
            onClick={onToggleSound}
            className={`p-1.5 rounded-xl transition-all cursor-pointer ${
              currentProfile.soundEnabled
                ? 'text-[#3D75DE] bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={
              currentProfile.soundEnabled
                ? 'Tactile Audio: Enabled'
                : 'Tactile Audio: Muted'
            }
          >
            {currentProfile.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Light / Dark Mode Toggle */}
          <button
            id="btn-toggle-theme"
            type="button"
            onClick={onToggleTheme}
            className="p-1.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* System Notification Bell */}
          <button
            id="btn-toggle-notifications"
            type="button"
            onClick={handleRequestNotif}
            className={`p-1.5 rounded-xl transition-all cursor-pointer relative ${
              notifPermission === 'granted'
                ? 'text-[#3D75DE] bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400'
                : notifPermission === 'denied'
                ? 'text-red-500 bg-red-50 dark:bg-red-950/40'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title={
              notifPermission === 'granted'
                ? 'Notifications Active'
                : notifPermission === 'denied'
                ? 'Notifications Denied in Browser'
                : 'Enable Browser Notifications'
            }
          >
            <Bell className="w-4 h-4" />
            {notifPermission === 'default' && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#3D75DE] rounded-full animate-ping" />
            )}
          </button>

          {/* User Account Avatar with Dropdown for Profile & Settings */}
          <div className="relative ml-1" ref={profileDropdownRef}>
            <button
              id="btn-profile-header"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 hover:border-[#3D75DE] dark:hover:border-blue-400 flex items-center justify-center font-bold text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 transition-all shrink-0 cursor-pointer shadow-2xs"
              title={`${currentProfile.name} · Account`}
            >
              {currentProfile.avatarUrl ? (
                <img
                  src={currentProfile.avatarUrl}
                  alt={currentProfile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {currentProfile.name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {currentProfile.email || 'Personal Account'}
                  </p>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectView('profile');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-[#3D75DE]" />
                    <span>Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectView('settings');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-slate-500" />
                    <span>Settings</span>
                  </button>
                </div>

                {onLogout && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onLogout();
                      }}
                      className="w-full px-3 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

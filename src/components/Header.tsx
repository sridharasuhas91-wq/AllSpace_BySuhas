import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Sun,
  Moon,
  User as UserIcon,
  Settings,
  LogOut,
} from 'lucide-react';
import { ActiveView, UserProfile } from '../types';
import { LiveClock } from './LiveClock';
import { User } from 'firebase/auth';

interface HeaderProps {
  currentProfile: UserProfile;
  currentUser: User | null;
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  pendingTasksCount?: number;
  notesCount?: number;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenQuickAdd: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToProfile: () => void;
  onOpenAuthModal: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentProfile,
  onSelectView,
  onToggleTheme,
  onToggleSound,
  onNavigateToDashboard,
  onNavigateToProfile,
  onLogout,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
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

  const isDark = currentProfile.theme === 'dark';

  const initials =
    currentProfile.name
      .split(' ')
      .map((n) => n.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'SS';

  return (
    <header className="sticky top-0 z-30 w-full max-w-full border-b transition-colors bg-white/85 dark:bg-[#1B1D2C]/85 backdrop-blur-xl border-[#ECE8F6] dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2 min-w-0">
        {/* Left side: Stacked Brand Logo + App Name Below */}
        <div className="flex items-center shrink-0">
          <button
            id="brand-allspace-link"
            type="button"
            onClick={onNavigateToDashboard || onNavigateToProfile}
            className="flex flex-col items-center justify-center gap-0.5 select-none group cursor-pointer transition-transform active:scale-95 py-1"
            title="Go to Dashboard"
          >
            <img
              src="/logo.svg"
              alt="AllSpace Logo"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-xl object-contain shadow-2xs group-hover:scale-105 transition-transform"
            />
            <span className="font-extrabold text-[#18183A] dark:text-white tracking-tight text-[10px] sm:text-[11px] leading-none group-hover:text-[#6D4AFF] dark:group-hover:text-[#A995FF] transition-colors">
              AllSpace
            </span>
          </button>
        </div>

        {/* Center: Live Digital Clock (device timezone, no seconds) */}
        <div className="flex items-center justify-center min-w-0">
          <LiveClock timeFormat={currentProfile.timeFormat || '12h'} />
        </div>

        {/* Right side controls (bounded neatly within viewport) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            id="btn-toggle-sound"
            type="button"
            onClick={onToggleSound}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
              currentProfile.soundEnabled
                ? 'text-[#6D4AFF] bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 dark:text-[#A995FF]'
                : 'text-[#8D90A6] hover:text-[#18183A] dark:hover:text-slate-300 hover:bg-[#F7F5FC] dark:hover:bg-slate-800'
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

          <button
            id="btn-toggle-theme"
            type="button"
            onClick={onToggleTheme}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-[#6E7187] dark:text-slate-400 hover:bg-[#EFEAFF]/70 dark:hover:bg-slate-800 transition-all cursor-pointer shrink-0"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-[#18183A]" />
            )}
          </button>

          {/* User Account Avatar with Dropdown */}
          <div className="relative shrink-0" ref={profileDropdownRef}>
            <button
              id="btn-profile-header"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl overflow-hidden border border-[#E5E2F3] dark:border-slate-700 hover:border-[#6D4AFF] dark:hover:border-[#A995FF] flex items-center justify-center font-bold text-xs text-[#6D4AFF] dark:text-[#A995FF] bg-[#EFEAFF] dark:bg-slate-800 transition-all shrink-0 cursor-pointer shadow-2xs"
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
              <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3.5 py-2.5 border-b border-[#F1EEF9] dark:border-slate-800">
                  <p className="text-xs font-bold text-[#18183A] dark:text-white truncate">
                    {currentProfile.name}
                  </p>
                  <p className="text-[11px] text-[#6E7187] dark:text-slate-400 truncate mt-0.5">
                    {currentProfile.email || 'Personal Account'}
                  </p>
                </div>

                <div className="py-1 px-1">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectView('profile');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold text-[#18183A] dark:text-slate-300 hover:bg-[#EFEAFF]/70 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-[#6D4AFF]" />
                    <span>Profile &amp; Account</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectView('settings');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold text-[#18183A] dark:text-slate-300 hover:bg-[#EFEAFF]/70 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#6E7187]" />
                    <span>More &amp; Settings</span>
                  </button>
                </div>

                {onLogout && (
                  <div className="border-t border-[#F1EEF9] dark:border-slate-800 pt-1 px-1">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        onLogout();
                      }}
                      className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2.5 transition-colors cursor-pointer"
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

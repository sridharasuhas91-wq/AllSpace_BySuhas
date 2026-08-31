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
  const navDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        navDropdownRef.current &&
        !navDropdownRef.current.contains(event.target as Node)
      ) {
        setNavDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRequestNotif = async () => {
    const perm = await NotificationService.requestPermission();
    setNotifPermission(perm);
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

  // Navigation Items (Tasks is accessible via AllSpace logo / sidebar; top bar hosts Planner, Habits, Notes, Calendar)
  const navItems = [
    {
      id: 'planner' as ActiveView,
      label: 'Planner',
      icon: Clock,
      badge: null,
      badgeColor: undefined,
    },
    {
      id: 'habits' as ActiveView,
      label: 'Habits',
      icon: Flame,
      badge: habitsCount > 0 ? `${habitsCount}🔥` : null,
      badgeColor: 'bg-orange-500 text-white',
    },
    {
      id: 'notes' as ActiveView,
      label: 'Notes',
      icon: StickyNote,
      badge: notesCount > 0 ? notesCount : null,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'calendar' as ActiveView,
      label: 'Calendar',
      icon: Calendar,
      badge: null,
      badgeColor: undefined,
    },
  ];

  // Current active label for mobile button
  const currentNav = navItems.find((item) => activeView === item.id);
  const currentNavLabel = currentNav ? currentNav.label : 'Views';

  return (
    <header className="sticky top-0 z-30 w-full border-b transition-colors bg-[#FAFBFA]/90 dark:bg-slate-900/90 backdrop-blur-md border-slate-200/80 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-14 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Left side: Brand Title Link & Mobile Drawer Icon */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {onOpenMobileMenu && (
            <button
              id="btn-mobile-menu"
              onClick={onOpenMobileMenu}
              className="md:hidden p-1 -ml-0.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          {/* Hyperlinked AllSpace pointing to Dashboard */}
          <button
            id="brand-allspace-link"
            type="button"
            onClick={onNavigateToDashboard || onNavigateToProfile}
            className="flex items-center gap-1.5 select-none group text-left cursor-pointer transition-transform active:scale-95"
            title="Go to Dashboard"
          >
            <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base sm:text-lg group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors underline decoration-transparent group-hover:decoration-emerald-500 underline-offset-4">
              AllSpace
            </span>
          </button>
        </div>

        {/* Center / Top Section: Main Navigation Tabs on Desktop */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200/70 dark:border-slate-700/70">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeView === item.id ||
              (item.id === 'dashboard' &&
                (activeView === 'today' ||
                  activeView === 'upcoming' ||
                  activeView === 'overdue' ||
                  activeView === 'completed'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-700/60'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive
                      ? 'text-[#3D75DE] dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`px-1.5 py-0.2 text-[9px] font-bold rounded-full leading-none ${
                      item.badgeColor ||
                      'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right side: Mobile View Dropdown + Live Clock + Cloud Sync + Theme + Avatar */}
        <div className="flex items-center gap-1 sm:gap-2 min-w-0">
          {/* Mobile View Switcher Menu Dropdown */}
          <div className="relative lg:hidden" ref={navDropdownRef}>
            <button
              type="button"
              id="btn-mobile-view-dropdown"
              onClick={() => setNavDropdownOpen(!navDropdownOpen)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all shrink-0 cursor-pointer"
              title="Switch View"
            >
              <span>{currentNavLabel}</span>
              <ChevronDown
                className={`w-3 h-3 text-slate-500 transition-transform duration-150 ${
                  navDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {navDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-1 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  Select View
                </div>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    activeView === item.id ||
                    (item.id === 'dashboard' &&
                      (activeView === 'today' ||
                        activeView === 'upcoming' ||
                        activeView === 'overdue' ||
                        activeView === 'completed'));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectView(item.id);
                        setNavDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-[#3D75DE] dark:text-blue-400 font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`px-1.5 py-0.2 text-[9px] font-bold rounded-full leading-none ${
                            item.badgeColor ||
                            'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Continuous Running Clock with Date & Time */}
          <LiveClock
            timeZone={currentProfile.timeZone || 'local'}
            timeFormat={currentProfile.timeFormat || '12h'}
            selectable={false}
            showSyncedIndicator={false}
          />

          {/* Minimal Icon Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1 pl-1 border-l border-slate-200/80 dark:border-slate-800 shrink-0">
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

          {/* Clean User Profile Avatar */}
          <button
            id="btn-profile-header"
            onClick={onNavigateToProfile}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 flex items-center justify-center font-bold text-[10px] sm:text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 transition-all ml-1 shrink-0 cursor-pointer shadow-2xs"
            title={`${currentProfile.name} · Profile & Settings`}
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
        </div>
      </div>
    </header>
  );
};

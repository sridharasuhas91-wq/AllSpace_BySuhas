import React, { useState, useEffect } from 'react';
import {
  User,
  Settings as SettingsIcon,
  LogOut,
  Mail,
  Phone,
} from 'lucide-react';
import { ActiveView, Category, Note, Task, UserProfile } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { ProfileView } from './ProfileView';
import { SettingsView } from './SettingsView';

interface AccountViewProps {
  currentProfile: UserProfile;
  currentUser: FirebaseUser | null;
  tasks?: Task[];
  notes?: Note[];
  categories?: Category[];
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onReloadAllData: () => void;
  onOpenAuthModal: () => void;
  onSelectView?: (view: ActiveView) => void;
  onLogout?: () => void;
  onNavigateToVault?: () => void;
  onNavigateToCategories?: () => void;
  onNavigateToPlanner?: () => void;
  initialTab?: 'profile' | 'settings';
}

export const AccountView: React.FC<AccountViewProps> = ({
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
  onLogout,
  onNavigateToVault,
  onNavigateToCategories,
  onNavigateToPlanner,
  initialTab = 'settings',
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'settings'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Page Title matching Screenshot 1 & 5 ("More" / "Settings, account and more.") */}
      <div className="px-1">
        <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#18183A] dark:text-white">
          More
        </h1>
        <p className="text-xs sm:text-sm text-[#6E7187] dark:text-slate-400 mt-0.5">
          Settings, account and more.
        </p>
      </div>

      {/* Account Summary Card (Phone strictly below Email, Log Out neatly inside bounds) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800/80 allspace-card flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className="relative shrink-0">
            {currentProfile.avatarUrl ? (
              <img
                src={currentProfile.avatarUrl}
                alt={currentProfile.name}
                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#6D4AFF]/30"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF] font-extrabold text-base flex items-center justify-center">
                {currentProfile.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase() || 'SS'}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="text-base font-extrabold text-[#18183A] dark:text-white truncate">
              {currentProfile.name}
            </h2>

            {/* Email Address */}
            <div className="flex items-center gap-1.5 text-xs text-[#6E7187] dark:text-slate-400">
              <Mail className="w-3.5 h-3.5 text-[#8D90A6] shrink-0" />
              <span className="truncate">{currentProfile.email || 'Personal Account'}</span>
            </div>

            {/* Phone Number strictly below Email */}
            {currentProfile.phone && (
              <div className="flex items-center gap-1.5 text-xs text-[#6E7187] dark:text-slate-400 font-medium">
                <Phone className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#A995FF] shrink-0" />
                <span className="truncate tracking-wide tabular-nums">{currentProfile.phone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Segmented Switcher + Bounded Log Out */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
          <div className="p-1 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800 flex items-center gap-1 border border-[#ECE8F6] dark:border-slate-700/60">
            <button
              type="button"
              id="tab-account-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white dark:bg-slate-700 text-[#6D4AFF] dark:text-[#A995FF] shadow-2xs'
                  : 'text-[#6E7187] dark:text-slate-400 hover:text-[#18183A] dark:hover:text-slate-200'
              }`}
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              <span>Preferences</span>
            </button>

            <button
              type="button"
              id="tab-account-profile"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-white dark:bg-slate-700 text-[#6D4AFF] dark:text-[#A995FF] shadow-2xs'
                  : 'text-[#6E7187] dark:text-slate-400 hover:text-[#18183A] dark:hover:text-slate-200'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
          </div>

          {onLogout && (
            <button
              type="button"
              id="btn-account-logout"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-2xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-red-200/70 dark:border-red-800/40 shrink-0"
              title="Log Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' ? (
        <ProfileView
          currentProfile={currentProfile}
          onUpdateCurrentProfile={onUpdateCurrentProfile}
          onNavigateToVault={onNavigateToVault}
          isEmbeddedInAccount={true}
        />
      ) : (
        <SettingsView
          currentProfile={currentProfile}
          currentUser={currentUser}
          tasks={tasks}
          notes={notes}
          categories={categories}
          onUpdateCurrentProfile={onUpdateCurrentProfile}
          onToggleTheme={onToggleTheme}
          onToggleSound={onToggleSound}
          onReloadAllData={onReloadAllData}
          onOpenAuthModal={onOpenAuthModal}
          onSelectView={onSelectView}
          onNavigateToVault={onNavigateToVault}
          onNavigateToCategories={onNavigateToCategories}
          onNavigateToPlanner={onNavigateToPlanner}
          isEmbeddedInAccount={true}
        />
      )}
    </div>
  );
};

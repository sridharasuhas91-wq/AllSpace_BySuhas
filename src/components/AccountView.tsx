import React, { useState } from 'react';
import {
  User,
  Settings as SettingsIcon,
  LogOut,
  Mail,
  Phone,
} from 'lucide-react';
import { UserProfile } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { ProfileView } from './ProfileView';
import { SettingsView } from './SettingsView';

interface AccountViewProps {
  currentProfile: UserProfile;
  currentUser: FirebaseUser | null;
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onReloadAllData: () => void;
  onOpenAuthModal: () => void;
  onLogout?: () => void;
  onNavigateToVault?: () => void;
  initialTab?: 'profile' | 'settings';
}

export const AccountView: React.FC<AccountViewProps> = ({
  currentProfile,
  currentUser,
  onUpdateCurrentProfile,
  onToggleTheme,
  onToggleSound,
  onReloadAllData,
  onOpenAuthModal,
  onLogout,
  onNavigateToVault,
  initialTab = 'profile',
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'settings'>(initialTab);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Apple ID Style Account Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden">
        {/* User Avatar + Identity */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className="relative shrink-0">
            {currentProfile.avatarUrl ? (
              <img
                src={currentProfile.avatarUrl}
                alt={currentProfile.name}
                className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#007AFF]/30"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[#007AFF] text-white font-bold text-base flex items-center justify-center">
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
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                {currentProfile.name}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#007AFF]/10 text-[#007AFF] dark:text-[#0A84FF] shrink-0">
                Account
              </span>
            </div>
            
            {/* Email Address */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{currentProfile.email || 'Personal Account'}</span>
            </div>

            {/* Phone Number below Email */}
            {currentProfile.phone && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Phone className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#0A84FF] shrink-0" />
                <span className="truncate tracking-wide">{currentProfile.phone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tab Controls + Log Out */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
          {/* iOS Segmented Control */}
          <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center gap-1 border border-slate-200/60 dark:border-slate-700/60">
            <button
              type="button"
              id="tab-account-profile"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-white dark:bg-slate-700 text-[#007AFF] dark:text-[#0A84FF] shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>

            <button
              type="button"
              id="tab-account-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white dark:bg-slate-700 text-[#007AFF] dark:text-[#0A84FF] shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              <span>Preferences</span>
            </button>
          </div>

          {onLogout && (
            <button
              type="button"
              id="btn-account-logout"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-red-200/70 dark:border-red-800/40 shrink-0"
              title="Log Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Embedded Tab Views (No Duplicate Headers!) */}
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
          onUpdateCurrentProfile={onUpdateCurrentProfile}
          onToggleTheme={onToggleTheme}
          onToggleSound={onToggleSound}
          onReloadAllData={onReloadAllData}
          onOpenAuthModal={onOpenAuthModal}
          isEmbeddedInAccount={true}
        />
      )}
    </div>
  );
};

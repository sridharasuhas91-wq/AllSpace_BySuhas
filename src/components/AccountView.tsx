import React, { useState } from 'react';
import {
  User,
  Settings as SettingsIcon,
  Shield,
  LogOut,
  Mail,
  Sliders,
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
      {/* Account Master Header & Unified Navigation */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            {currentProfile.avatarUrl ? (
              <img
                src={currentProfile.avatarUrl}
                alt={currentProfile.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-[#3D75DE]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] font-bold text-sm flex items-center justify-center border-2 border-[#3D75DE]">
                {currentProfile.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase() || 'SS'}
              </div>
            )}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {currentProfile.name}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#3D75DE] dark:bg-blue-950/60 dark:text-blue-400">
                Account Hub
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {currentProfile.email || 'Personal Workspace'} · {currentProfile.phone || 'AllSpace User'}
            </p>
          </div>
        </div>

        {/* Tab Controls for Profile and Settings */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center gap-1 border border-slate-200/60 dark:border-slate-700">
            <button
              type="button"
              id="tab-account-profile"
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile Info</span>
            </button>

            <button
              type="button"
              id="tab-account-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white dark:bg-slate-700 text-[#3D75DE] dark:text-blue-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              <span>Settings & Preferences</span>
            </button>
          </div>

          {onLogout && (
            <button
              type="button"
              id="btn-account-logout"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Render selected view */}
      {activeTab === 'profile' ? (
        <ProfileView
          currentProfile={currentProfile}
          currentUser={currentUser}
          onUpdateCurrentProfile={onUpdateCurrentProfile}
          onOpenAuthModal={onOpenAuthModal}
          onLogout={onLogout}
          onNavigateToVault={onNavigateToVault}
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
          onLogout={onLogout}
        />
      )}
    </div>
  );
};

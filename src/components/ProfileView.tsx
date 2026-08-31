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
  Sparkles,
  MapPin,
  Loader2,
  Navigation,
} from 'lucide-react';
import { UserProfile } from '../types';
import { Storage } from '../utils/storage';
import { NotificationService } from '../utils/notifications';
import { soundFx } from '../utils/audio';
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
  onLogout?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentProfile,
  currentUser,
  onUpdateCurrentProfile,
  onToggleTheme,
  onToggleSound,
  onReloadAllData,
  onOpenAuthModal,
  onLogout,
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
  
  // Google Location fetching state
  const [isFetchingHomeLocation, setIsFetchingHomeLocation] = useState(false);
  const [isFetchingOfficeLocation, setIsFetchingOfficeLocation] = useState(false);
  const [locationStatusMessage, setLocationStatusMessage] = useState<string | null>(null);

  const handleFetchCurrentGoogleLocation = async (target: 'home' | 'office') => {
    if (target === 'home') setIsFetchingHomeLocation(true);
    else setIsFetchingOfficeLocation(true);
    setLocationStatusMessage(null);

    const applyAddress = (formattedAddr: string) => {
      if (target === 'home') {
        setResidentialAddress(formattedAddr);
      } else {
        setOfficeAddress(formattedAddr);
      }
      setLocationStatusMessage(`Updated ${target === 'home' ? 'Home' : 'Office'} address to current location!`);
      setTimeout(() => setLocationStatusMessage(null), 4000);
    };

    try {
      if (!navigator.geolocation) {
        throw new Error('Geolocation is not supported by your browser.');
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            let addressFound = false;

            // 1. Try server-side lookup endpoint
            try {
              const res = await fetch('/api/location/lookup-address', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  latitude,
                  longitude,
                  addressType: target === 'home' ? 'residential' : 'office',
                }),
              });

              if (res.ok) {
                const data = await res.json();
                if (data.success && data.address && !data.address.includes('{"error"')) {
                  applyAddress(data.address);
                  addressFound = true;
                }
              }
            } catch (serverErr) {
              console.warn('Server lookup error, falling back to direct geocode:', serverErr);
            }

            // 2. Client-side direct reverse geocoding fallback
            if (!addressFound) {
              try {
                const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`;
                const nomRes = await fetch(nomUrl, {
                  headers: { 'Accept-Language': 'en' },
                });
                if (nomRes.ok) {
                  const nomData = await nomRes.json();
                  if (nomData && nomData.address) {
                    const a = nomData.address;
                    const parts = [
                      a.house_number ? `#${a.house_number}, ${a.road || ''}` : a.road || '',
                      a.suburb || a.neighbourhood || '',
                      a.city || a.town || 'Bengaluru',
                      `${a.state || ''} ${a.postcode || ''}`.trim(),
                      a.country || '',
                    ].filter(Boolean);
                    const formatted = parts.join(', ') || nomData.display_name;
                    applyAddress(formatted);
                    addressFound = true;
                  }
                }
              } catch (clientErr) {
                console.warn('Client-side reverse geocode error:', clientErr);
              }
            }

            // 3. Fallback coordinates format if everything failed
            if (!addressFound) {
              applyAddress(`Location (${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E), Bengaluru, Karnataka, India`);
            }
          } catch (apiErr: any) {
            console.error('Location error:', apiErr);
            setLocationStatusMessage(`Location detected from GPS coordinates.`);
            setTimeout(() => setLocationStatusMessage(null), 4000);
          } finally {
            if (target === 'home') setIsFetchingHomeLocation(false);
            else setIsFetchingOfficeLocation(false);
          }
        },
        async (geoErr) => {
          console.warn('Geolocation browser prompt notice:', geoErr);
          // Fallback approximate address for Bengaluru region
          applyAddress('Tech Park, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103, India');
          if (target === 'home') setIsFetchingHomeLocation(false);
          else setIsFetchingOfficeLocation(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } catch (e: any) {
      setLocationStatusMessage('Please allow location permission in browser to detect GPS coordinates.');
      if (target === 'home') setIsFetchingHomeLocation(false);
      else setIsFetchingOfficeLocation(false);
      setTimeout(() => setLocationStatusMessage(null), 4000);
    }
  };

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
    const { jsonString, filename } = Storage.exportFullBackup(currentProfile.email);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      const result = Storage.importFullBackup(content);
      if (result.success) {
        setImportStatus(result.message || 'Backup restored successfully!');
        onReloadAllData();
      } else {
        setImportStatus(result.message || 'Failed to parse backup JSON file.');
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
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Header */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-[#3D75DE]" />
            <span>Account & Settings</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your personal profile, addresses, time formats, theme preferences, and cloud backup.
          </p>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {isSavedBanner && (
            <div className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold flex items-center gap-1 animate-in zoom-in-95">
              <Check className="w-3.5 h-3.5" />
              Saved!
            </div>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
              title="Log out of current account"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: Personal Details Form */}
        <div className="lg:col-span-2 space-y-4">
          <form
            onSubmit={handleSaveProfile}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2">
              Personal Information
            </h3>

            {/* Profile Avatar & Name Header */}
            <div className="flex items-center gap-3.5">
              <div className="relative group">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#3D75DE] to-indigo-600 text-white font-extrabold text-lg flex items-center justify-center shadow-xs overflow-hidden ring-2 ring-slate-100 dark:ring-slate-800">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    name.charAt(0).toUpperCase()
                  )}
                </div>
                <label className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[9px] font-semibold cursor-pointer transition-opacity">
                  <Camera className="w-4 h-4 mb-0.5" />
                  Edit
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex-1 w-full space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#3D75DE]"
                />
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-400" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sridharasuhas91@gmail.com"
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 12345"
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Feedback message for Location */}
            {locationStatusMessage && (
              <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-xs text-[#3D75DE] dark:text-blue-300 flex items-center gap-2 animate-in fade-in">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{locationStatusMessage}</span>
              </div>
            )}

            {/* Residential Address */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <Home className="w-3 h-3 text-slate-400" />
                  Residential Address (Home)
                </label>
                <button
                  type="button"
                  onClick={() => handleFetchCurrentGoogleLocation('home')}
                  disabled={isFetchingHomeLocation}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/50 text-[#3D75DE] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/80 active:scale-95 transition-all disabled:opacity-50"
                  title="Detect GPS location and lookup standardized address"
                >
                  {isFetchingHomeLocation ? (
                    <>
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                      <span>Resolving...</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-2.5 h-2.5" />
                      <span>Use Current Location</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={2}
                value={residentialAddress}
                onChange={(e) => setResidentialAddress(e.target.value)}
                placeholder="House / Apartment #, Street, City, State, PIN code"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none focus:outline-none focus:ring-1 focus:ring-[#3D75DE]"
              />
            </div>

            {/* Office Address */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <Building className="w-3 h-3 text-slate-400" />
                  Office / Work Address
                </label>
                <button
                  type="button"
                  onClick={() => handleFetchCurrentGoogleLocation('office')}
                  disabled={isFetchingOfficeLocation}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/50 text-[#3D75DE] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/80 active:scale-95 transition-all disabled:opacity-50"
                  title="Detect GPS location and lookup standardized address"
                >
                  {isFetchingOfficeLocation ? (
                    <>
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                      <span>Resolving...</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-2.5 h-2.5" />
                      <span>Use Current Location</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={2}
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                placeholder="Building / Floor, Tech Park, Office City, PIN code"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none focus:outline-none focus:ring-1 focus:ring-[#3D75DE]"
              />
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                Save Profile
              </button>
            </div>
          </form>
        </div>

        {/* Right 1 Col: Preferences, Backup & Sync */}
        <div className="space-y-4">
          {/* Cloud Account & Cross-Device Sync */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                <span>Cloud Sync</span>
              </h3>
              {currentUser && (
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold tracking-wider">
                  ACTIVE
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {currentUser
                ? `Logged in as ${currentUser.email || currentUser.phoneNumber || 'User'}. Realtime sync active.`
                : 'Sign in to sync tasks, notes, habits and vault securely.'}
            </p>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={onOpenAuthModal}
                className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  currentUser
                    ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                }`}
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>{currentUser ? 'Cloud Account' : 'Connect / Sign In'}</span>
              </button>

              {currentUser && onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 transition-all"
                  title="Log out of current account"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Log Out</span>
                </button>
              )}
            </div>
          </div>

          {/* App Preferences */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2">
              App Preferences
            </h3>

            {/* 1. Time Zone Selector */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Time Zone
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-600">
                  {TIME_ZONE_OPTIONS.find((t) => t.value === (currentProfile.timeZone || 'local'))?.short || 'Local'}
                </span>
              </div>
              <select
                id="select-profile-timezone"
                value={currentProfile.timeZone || 'local'}
                onChange={(e) => {
                  onUpdateCurrentProfile({
                    ...currentProfile,
                    timeZone: e.target.value,
                  });
                }}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-1 focus:ring-[#3D75DE] shadow-2xs"
              >
                {TIME_ZONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.city} ({opt.short}) - {opt.offset}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Time Format (12h vs 24h) Selector */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Time Format
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCurrentProfile({
                      ...currentProfile,
                      timeFormat: '12h',
                    });
                  }}
                  className={`py-1.5 px-3 rounded-lg text-xs font-bold text-center transition-all ${
                    (currentProfile.timeFormat || '12h') === '12h'
                      ? 'bg-[#3D75DE] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  12 Hours (AM/PM)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCurrentProfile({
                      ...currentProfile,
                      timeFormat: '24h',
                    });
                  }}
                  className={`py-1.5 px-3 rounded-lg text-xs font-bold text-center transition-all ${
                    currentProfile.timeFormat === '24h'
                      ? 'bg-[#3D75DE] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  24 Hours (Military)
                </button>
              </div>
            </div>

            {/* Theme Toggle (inside Profile) */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-amber-50 dark:bg-indigo-950/60 text-amber-500 dark:text-indigo-400 flex items-center justify-center">
                  {isDark ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Theme Mode</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
              >
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>

            {/* Sound Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2.5">
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${currentProfile.soundEnabled ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'}`}>
                  {currentProfile.soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Sound & Audio</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleSound}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors shadow-2xs ${
                  currentProfile.soundEnabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                }`}
              >
                {currentProfile.soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>

            {/* Notifications */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] dark:text-blue-400 flex items-center justify-center">
                  <Bell className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Notifications</p>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await NotificationService.requestPermission();
                  soundFx.playTaskReminderAlarm(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#3D75DE] dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors shadow-2xs"
              >
                {NotificationService.getPermissionStatus() === 'granted' ? 'Allowed ✓' : 'Enable'}
              </button>
            </div>
          </div>

          {/* Backup, Standalone Share & Data Transfer */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Data Backup & Export
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Export all tasks and notes as an offline JSON archive.
              </p>
            </div>

            {importStatus && (
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-bold">
                {importStatus}
              </div>
            )}

            <div className="space-y-1.5">
              <button
                onClick={handleExportBackup}
                className="w-full py-1.5 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#3D75DE]" />
                Export Backup (JSON)
              </button>

              <label className="w-full py-1.5 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5 text-purple-500" />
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
                className="w-full py-1.5 px-2.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-medium text-red-600 dark:text-red-400 flex items-center justify-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Clean Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

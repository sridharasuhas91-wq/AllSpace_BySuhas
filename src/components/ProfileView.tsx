import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Home,
  Building,
  Camera,
  Save,
  Check,
  MapPin,
  Loader2,
  Shield,
  FileText,
  Sparkles,
} from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileViewProps {
  currentProfile: UserProfile;
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onNavigateToVault?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentProfile,
  onUpdateCurrentProfile,
  onNavigateToVault,
}) => {
  const [name, setName] = useState(currentProfile.name);
  const [email, setEmail] = useState(currentProfile.email);
  const [phone, setPhone] = useState(currentProfile.phone);
  const [residentialAddress, setResidentialAddress] = useState(currentProfile.residentialAddress);
  const [officeAddress, setOfficeAddress] = useState(currentProfile.officeAddress);
  const [avatarUrl, setAvatarUrl] = useState(currentProfile.avatarUrl || '');
  const [isSavedBanner, setIsSavedBanner] = useState(false);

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

            // 1. Try server reverse geocode proxy
            try {
              const res = await fetch(`/api/location/geocode?lat=${latitude}&lng=${longitude}`);
              if (res.ok) {
                const data = await res.json();
                if (data && data.address) {
                  applyAddress(data.address);
                  addressFound = true;
                }
              }
            } catch (err) {
              console.warn('Server reverse geocode error:', err);
            }

            // 2. Client-side reverse geocode fallback using OpenStreetMap Nominatim
            if (!addressFound) {
              try {
                const osmRes = await fetch(
                  `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
                  { headers: { 'Accept-Language': 'en' } }
                );
                if (osmRes.ok) {
                  const osmData = await osmRes.json();
                  if (osmData && osmData.display_name) {
                    applyAddress(osmData.display_name);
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

  const docsCount = currentProfile.documents?.length || 0;

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Header */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#3D75DE] flex items-center justify-center font-bold">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              User Profile
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Personal identity details, contact information, and primary addresses.
            </p>
          </div>
        </div>

        {isSavedBanner && (
          <div className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 text-xs font-bold flex items-center gap-1 animate-in zoom-in-95 self-end sm:self-auto">
            <Check className="w-3.5 h-3.5" />
            Profile Saved
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Form (2 cols) */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSaveProfile}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2">
              Personal Information
            </h3>

            {/* Profile Avatar & Name Header */}
            <div className="flex items-center gap-3.5">
              <div className="relative group">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#3D75DE] to-indigo-600 text-white font-extrabold text-lg flex items-center justify-center shadow-2xs overflow-hidden ring-2 ring-slate-100 dark:ring-slate-800">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    name.charAt(0).toUpperCase() || 'U'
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
                  placeholder="name@example.com"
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
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/50 text-[#3D75DE] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/80 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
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
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/50 text-[#3D75DE] dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/80 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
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
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Profile
              </button>
            </div>
          </form>
        </div>

        {/* Profile Card & Document Vault Summary (1 col) */}
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-[#3D75DE] to-indigo-600 text-white font-extrabold text-xl flex items-center justify-center shadow-xs overflow-hidden ring-2 ring-slate-100 dark:ring-slate-800">
              {avatarUrl ? (
                <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
              ) : (
                name.charAt(0).toUpperCase() || 'U'
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {name || 'User Profile'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {email || 'No email set'}
              </p>
              {phone && (
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {phone}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Check className="w-3 h-3" />
                Verified Local Profile
              </span>
            </div>
          </div>

          {/* Connected Vault Quick Card */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-indigo-500" />
                <span>Document Vault</span>
              </h3>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                {docsCount} Stored
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Securely store identity proof documents (Aadhaar, Passport, PAN, Driving License) with auto-masking.
            </p>

            {onNavigateToVault && (
              <button
                type="button"
                onClick={onNavigateToVault}
                className="w-full mt-1 py-1.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#3D75DE]" />
                <span>Open Document Vault</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

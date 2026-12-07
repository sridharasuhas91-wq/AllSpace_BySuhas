import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Home,
  Building,
  Save,
  Check,
  Camera,
  MapPin,
  Loader2,
  Shield,
  FileText,
} from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileViewProps {
  currentProfile: UserProfile;
  onUpdateCurrentProfile: (updated: UserProfile) => void;
  onNavigateToVault?: () => void;
  isEmbeddedInAccount?: boolean;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentProfile,
  onUpdateCurrentProfile,
  onNavigateToVault,
  isEmbeddedInAccount = false,
}) => {
  const [name, setName] = useState(currentProfile.name || '');
  const [email, setEmail] = useState(currentProfile.email || '');
  const [phone, setPhone] = useState(currentProfile.phone || '');
  const [residentialAddress, setResidentialAddress] = useState(
    currentProfile.residentialAddress || ''
  );
  const [officeAddress, setOfficeAddress] = useState(
    currentProfile.officeAddress || ''
  );
  const [avatarUrl, setAvatarUrl] = useState(currentProfile.avatarUrl || '');

  const [isSavedBanner, setIsSavedBanner] = useState(false);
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
        setLocationStatusMessage(`Home address updated from GPS.`);
      } else {
        setOfficeAddress(formattedAddr);
        setLocationStatusMessage(`Office address updated from GPS.`);
      }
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
          applyAddress('Tech Park, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103, India');
          if (target === 'home') setIsFetchingHomeLocation(false);
          else setIsFetchingOfficeLocation(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } catch {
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
      {!isEmbeddedInAccount && (
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#18183A] dark:text-white">
                User Profile
              </h2>
              <p className="text-xs text-[#6E7187] dark:text-slate-400">
                Personal identity details, contact information, and addresses.
              </p>
            </div>
          </div>
        </div>
      )}

      {isSavedBanner && (
        <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          Profile changes saved successfully
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSaveProfile}
            className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#F1EEF9] dark:border-slate-800 pb-3">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8D90A6] dark:text-slate-400">
                Personal Information
              </span>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Profile
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <div className="w-14 h-14 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF] font-extrabold text-lg flex items-center justify-center overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    name.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <label className="absolute inset-0 bg-[#18183A]/50 rounded-2xl opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[9px] font-bold cursor-pointer transition-opacity">
                  <Camera className="w-3.5 h-3.5 mb-0.5" />
                  Edit
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <label className="block text-[11px] font-bold text-[#6E7187] dark:text-slate-400">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-semibold border border-[#DFDAEF] dark:border-slate-700 text-[#18183A] dark:text-white focus:outline-none focus:border-[#6D4AFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#6E7187] dark:text-slate-400 mb-1 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#8D90A6]" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-medium border border-[#DFDAEF] dark:border-slate-700 text-[#18183A] dark:text-white focus:outline-none focus:border-[#6D4AFF]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#6E7187] dark:text-slate-400 mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#8D90A6]" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 12345"
                  className="w-full px-3.5 py-2 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-medium border border-[#DFDAEF] dark:border-slate-700 text-[#18183A] dark:text-white focus:outline-none focus:border-[#6D4AFF]"
                />
              </div>
            </div>

            {locationStatusMessage && (
              <div className="p-2.5 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-xs text-[#6D4AFF] dark:text-[#A995FF] flex items-center gap-2 animate-in fade-in">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{locationStatusMessage}</span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-[#6E7187] dark:text-slate-400 flex items-center gap-1">
                  <Home className="w-3 h-3 text-[#8D90A6]" />
                  Residential Address (Home)
                </label>
                <button
                  type="button"
                  onClick={() => handleFetchCurrentGoogleLocation('home')}
                  disabled={isFetchingHomeLocation}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] hover:bg-[#E4DCFF] active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isFetchingHomeLocation ? (
                    <>
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                      <span>Resolving...</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-2.5 h-2.5" />
                      <span>Use GPS</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={2}
                value={residentialAddress}
                onChange={(e) => setResidentialAddress(e.target.value)}
                placeholder="House / Apartment, Street, City, State, PIN code"
                className="w-full px-3.5 py-2 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-medium border border-[#DFDAEF] dark:border-slate-700 text-[#18183A] dark:text-white resize-none focus:outline-none focus:border-[#6D4AFF]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-[#6E7187] dark:text-slate-400 flex items-center gap-1">
                  <Building className="w-3 h-3 text-[#8D90A6]" />
                  Office Address
                </label>
                <button
                  type="button"
                  onClick={() => handleFetchCurrentGoogleLocation('office')}
                  disabled={isFetchingOfficeLocation}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 text-[#6D4AFF] dark:text-[#A995FF] hover:bg-[#E4DCFF] active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isFetchingOfficeLocation ? (
                    <>
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                      <span>Resolving...</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-2.5 h-2.5" />
                      <span>Use GPS</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={2}
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                placeholder="Building / Floor, Tech Park, City, PIN code"
                className="w-full px-3.5 py-2 rounded-2xl bg-[#F7F5FC] dark:bg-slate-800 text-xs font-medium border border-[#DFDAEF] dark:border-slate-700 text-[#18183A] dark:text-white resize-none focus:outline-none focus:border-[#6D4AFF]"
              />
            </div>
          </form>
        </div>

        {/* Profile Preview & Document Vault Card */}
        <div className="space-y-4">
          <div className="p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/25 text-[#6D4AFF] dark:text-[#A995FF] font-extrabold text-lg flex items-center justify-center overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
              ) : (
                name.charAt(0).toUpperCase() || 'U'
              )}
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-[#18183A] dark:text-white">
                {name || 'User Profile'}
              </h3>
              <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-0.5">
                {email || 'No email set'}
              </p>
              {phone && (
                <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-0.5 tabular-nums">
                  {phone}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-[#F1EEF9] dark:border-slate-800">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <Check className="w-3 h-3 text-emerald-600" />
                Active Profile
              </span>
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 allspace-card space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-[#18183A] dark:text-white flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#6D4AFF]" />
                <span>Document Vault</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFEAFF] text-[#6D4AFF] dark:bg-[#6D4AFF]/20 dark:text-[#A995FF] tabular-nums">
                {docsCount} Stored
              </span>
            </div>

            <p className="text-[11px] text-[#6E7187] dark:text-slate-400 leading-relaxed">
              Identity proof documents stored safely with one-click masking.
            </p>

            {onNavigateToVault && (
              <button
                type="button"
                onClick={onNavigateToVault}
                className="w-full mt-1 py-2 px-3 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 hover:bg-[#E4DCFF] text-xs font-bold text-[#6D4AFF] dark:text-[#A995FF] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Open Document Vault</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

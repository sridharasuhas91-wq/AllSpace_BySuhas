import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  Upload,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Globe,
  Laptop,
  User as UserIcon,
} from 'lucide-react';
import { Storage } from '../utils/storage';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  onRestoreFromBackup?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onRestoreFromBackup,
}) => {
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<string | null>(null);

  const handleGuestLogin = () => {
    const guestUser: any = {
      uid: 'guest-local-user',
      email: 'guest@allspace.app',
      displayName: 'Local User',
      isAnonymous: true,
    };
    setSuccessMsg('Entering Local Workspace...');
    setTimeout(() => {
      onLoginSuccess(guestUser);
    }, 400);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setUnauthorizedDomain(null);
    setLoading(true);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg('Please enter a valid email address.');
      setLoading(false);
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      setLoading(false);
      return;
    }

    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        setSuccessMsg('Account created successfully! Syncing your data...');
        setTimeout(() => {
          onLoginSuccess(userCredential.user);
        }, 600);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
        setSuccessMsg('Welcome back! Loading your synced tasks...');
        setTimeout(() => {
          onLoginSuccess(userCredential.user);
        }, 600);
      }
    } catch (err: any) {
      console.error('Authentication error:', err);
      if (
        err.code === 'auth/unauthorized-domain' ||
        err.message?.includes('unauthorized-domain')
      ) {
        const currentDomain = window.location.hostname || 'this domain';
        setUnauthorizedDomain(currentDomain);
        setErrorMsg(`Firebase: Error (auth/unauthorized-domain). Domain "${currentDomain}" is not in your Firebase authorized list.`);
      } else if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        setErrorMsg('Invalid email or password. New user? Click "Create a free account" below.');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('An account with this email already exists. Please sign in.');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('Password should be at least 6 characters.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMsg('The email address format is invalid.');
      } else {
        setErrorMsg(err.message || 'Failed to authenticate. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setUnauthorizedDomain(null);
    setLoading(true);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      setSuccessMsg('Google connected! Syncing tasks across devices...');
      setTimeout(() => {
        onLoginSuccess(res.user);
      }, 700);
    } catch (err: any) {
      if (
        err.code === 'auth/popup-closed-by-user' ||
        err.code === 'auth/cancelled-popup-request'
      ) {
        console.info('Google Sign-in popup closed by user.');
      } else if (
        err.code === 'auth/unauthorized-domain' ||
        err.message?.includes('unauthorized-domain')
      ) {
        console.error('Google Sign In Error:', err);
        const currentDomain = window.location.hostname || 'this domain';
        setUnauthorizedDomain(currentDomain);
        setErrorMsg(`Firebase: Error (auth/unauthorized-domain). This deployment domain is not in your Firebase authorized list.`);
      } else if (err.code === 'auth/popup-blocked') {
        console.warn('Google Sign In popup blocked by browser.');
        setErrorMsg('Sign-in popup was blocked by browser. Please allow popups for this site.');
      } else {
        console.error('Google Sign In Error:', err);
        setErrorMsg(err.message || 'Google Sign-in was cancelled or encountered an issue.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBackupUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLoading(true);
      const text = await file.text();
      const parsed = Storage.parseBackupFile(text);
      if (!parsed.valid) {
        setErrorMsg(parsed.error || 'Invalid backup file. Please provide a valid AllSpace backup JSON file.');
        setLoading(false);
        return;
      }

      if (parsed.userEmail) {
        setEmail(parsed.userEmail);
        setShowEmailForm(true);
      }

      const result = Storage.importFullBackup(text);
      if (result.success) {
        setRestoreStatus(result.message || `Restored profile for ${parsed.userEmail || 'user'}. Sign in to sync across devices.`);
        onRestoreFromBackup?.();
      } else {
        setErrorMsg(result.message || 'Failed to restore backup.');
      }
    } catch (err: any) {
      setErrorMsg('Failed to read backup file: ' + err.message);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F7F5FC] dark:bg-[#13141F] text-[#18183A] dark:text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 select-none overflow-hidden">
      {/* Subtle Ambient Background Waves */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-[#E8E1FF]/70 dark:bg-[#6D4AFF]/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-[#ECE6FF]/80 dark:bg-[#6D4AFF]/10 blur-3xl" />
        <svg
          className="absolute bottom-0 left-0 right-0 w-full h-44 text-[#EDE8FF]/70 dark:text-[#6D4AFF]/5"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path
            fill="currentColor"
            d="M0,192L60,181.3C120,171,240,149,360,165.3C480,181,600,235,720,234.7C840,235,960,181,1080,160C1200,139,1320,149,1380,154.7L1440,160L1440,320L0,320Z"
          />
        </svg>
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-md bg-white dark:bg-[#1B1D2C] border border-[#ECE8F6] dark:border-slate-800 rounded-[28px] overflow-hidden allspace-card">
        {/* Top Pastel Horizon Banner with User's AllSpace Logo */}
        <div className="relative h-36 bg-gradient-to-b from-[#EFEAFF] via-[#F5F2FF] to-white dark:from-[#262344] dark:via-[#1F2035] dark:to-[#1B1D2C] flex flex-col items-center justify-center overflow-hidden">
          <svg
            className="absolute bottom-0 inset-x-0 w-full h-20 text-[#DCD3FF]/50 dark:text-[#6D4AFF]/15"
            viewBox="0 0 400 100"
            preserveAspectRatio="none"
          >
            <path d="M0,70 C90,25 180,90 280,45 C340,20 380,55 400,50 L400,100 L0,100 Z" fill="currentColor" />
            <path d="M0,85 C110,55 210,100 320,65 C365,50 385,72 400,70 L400,100 L0,100 Z" fill="currentColor" opacity="0.6" />
          </svg>
          <div className="relative z-10 flex flex-col items-center">
            <img
              src="/logo.svg"
              alt="AllSpace Logo"
              className="w-16 h-16 rounded-2xl object-contain shadow-md ring-4 ring-white/90 dark:ring-[#1B1D2C]"
            />
          </div>
        </div>

        <div className="px-6 sm:px-8 pb-7 pt-2">
          {/* Headline matching Screenshot 6 */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#18183A] dark:text-white">
              Log In to <span className="text-[#6D4AFF] dark:text-[#A995FF]">Continue</span>
            </h1>
            <p className="text-xs text-[#6E7187] dark:text-slate-400 mt-1.5 leading-relaxed">
              Sign in to AllSpace to sync your tasks, smart planner, and document vault across all your devices.
            </p>
          </div>

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 space-y-2.5 animate-in fade-in">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="font-semibold leading-relaxed">{errorMsg}</span>
              </div>

              {unauthorizedDomain && (
                <div className="pt-2 border-t border-red-200 dark:border-red-800/80 space-y-2">
                  <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-red-200 dark:border-red-900 text-[11px] space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[#18183A] dark:text-slate-200">
                      <Globe className="w-3.5 h-3.5 text-[#6D4AFF]" />
                      <span>How to Authorize Domain in Firebase:</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 text-[10px] leading-relaxed">
                      1. Go to <strong>Firebase Console &gt; Authentication &gt; Settings &gt; Authorized domains</strong>.<br />
                      2. Click <strong>Add domain</strong> and enter: <code className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px] text-[#6D4AFF]">{unauthorizedDomain}</code>.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleGuestLogin}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-98 cursor-pointer"
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    <span>Continue in Offline / Local Workspace Mode</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {restoreStatus && (
            <div className="mb-4 p-3 rounded-2xl bg-[#EFEAFF] dark:bg-[#6D4AFF]/20 border border-[#DDD4FF] dark:border-[#6D4AFF]/40 text-xs text-[#6D4AFF] dark:text-[#A995FF] flex items-start gap-2 animate-in fade-in">
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{restoreStatus}</span>
            </div>
          )}

          {/* Primary Google Sign-in Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 px-4 rounded-2xl border border-[#DFDAEF] dark:border-slate-700 bg-white dark:bg-slate-800/80 hover:bg-[#F7F5FC] dark:hover:bg-slate-700/80 font-bold text-xs text-[#18183A] dark:text-white flex items-center justify-between transition-all shadow-2xs active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
            <ChevronRight className="w-4 h-4 text-[#8D90A6] shrink-0" />
          </button>

          {/* Primary Violet Action / Email Sign-In Trigger or Form */}
          {!showEmailForm ? (
            <div className="mt-3 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setShowEmailForm(true);
                }}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white font-bold text-xs shadow-md shadow-[#6D4AFF]/25 active:scale-98 transition-all flex items-center justify-between cursor-pointer"
              >
                <UserIcon className="w-4 h-4 shrink-0" />
                <span>Log In Now</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(true);
                    setShowEmailForm(true);
                    setErrorMsg(null);
                  }}
                  className="text-xs font-bold text-[#6D4AFF] dark:text-[#A995FF] hover:underline cursor-pointer"
                >
                  Create a free account
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleEmailAuth} className="mt-4 space-y-3 animate-in fade-in duration-150">
              <div>
                <label className="block text-[11px] font-bold text-[#18183A] dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3.5 top-3 text-[#8D90A6]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-[#DFDAEF] dark:border-slate-700 bg-[#F7F5FC] dark:bg-slate-800 text-xs text-[#18183A] dark:text-white focus:outline-hidden focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#18183A] dark:text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 absolute left-3.5 top-3 text-[#8D90A6]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-[#DFDAEF] dark:border-slate-700 bg-[#F7F5FC] dark:bg-slate-800 text-xs text-[#18183A] dark:text-white focus:outline-hidden focus:border-[#6D4AFF] focus:ring-2 focus:ring-[#6D4AFF]/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-[#6D4AFF] hover:bg-[#5B3CE8] text-white font-bold text-xs shadow-md shadow-[#6D4AFF]/25 active:scale-98 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{isRegister ? 'Create Account & Sync' : 'Sign In to AllSpace'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(!isRegister);
                    setErrorMsg(null);
                    setUnauthorizedDomain(null);
                  }}
                  className="text-[#6D4AFF] dark:text-[#A995FF] font-bold hover:underline cursor-pointer"
                >
                  {isRegister ? 'Already have an account? Sign In' : 'Create a free account'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmailForm(false)}
                  className="text-[#8D90A6] hover:text-[#18183A] dark:hover:text-white font-semibold cursor-pointer"
                >
                  Back
                </button>
              </div>
            </form>
          )}

          {/* OR Divider */}
          <div className="flex items-center my-4">
            <div className="flex-1 border-t border-[#ECE8F6] dark:border-slate-800" />
            <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#8D90A6]">
              OR
            </span>
            <div className="flex-1 border-t border-[#ECE8F6] dark:border-slate-800" />
          </div>

          {/* Secondary Actions: Guest Workspace & Restore Backup */}
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleGuestLogin}
              className="text-[#6E7187] dark:text-slate-400 hover:text-[#18183A] dark:hover:text-white font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Laptop className="w-3.5 h-3.5 text-[#8D90A6]" />
              <span>Guest Workspace</span>
            </button>

            <label className="cursor-pointer font-bold text-[#6D4AFF] dark:text-[#A995FF] hover:underline flex items-center gap-1">
              <Upload className="w-3.5 h-3.5" />
              <span>Restore Backup</span>
              <input
                type="file"
                accept=".json"
                onChange={handleBackupUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Footer */}
          <div className="mt-5 pt-4 border-t border-[#F1EEF9] dark:border-slate-800 text-center space-y-1.5">
            <p className="text-[10px] text-[#8D90A6] flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              End-to-end cloud persistence and device synchronization
            </p>
            <p className="text-[10px] text-[#8D90A6]">
              Created by{' '}
              <a
                href="https://www.linkedin.com/in/suhas-sridhara/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#18183A] dark:text-slate-300 font-semibold hover:text-[#6D4AFF] hover:underline transition-colors"
              >
                Suhas Sridhara
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  Cloud,
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  Upload,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Globe,
  ExternalLink,
  Laptop,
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
        setErrorMsg('Invalid email or password. New user? Click "Create account" below.');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('An account with this email already exists. Please sign in below.');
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
        // User voluntarily closed or cancelled the popup - no error needed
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

      // Pre-fill email if available in backup
      if (parsed.userEmail) {
        setEmail(parsed.userEmail);
      }

      // Import local records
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
    <div className="min-h-screen bg-slate-100 dark:bg-[#191C22] text-slate-900 dark:text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 select-none font-sans">
      <div className="w-full max-w-md bg-white dark:bg-[#232730] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#3D75DE] text-white flex items-center justify-center mx-auto mb-3 shadow-md">
            <Cloud className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AllSpace
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Sign in to access your synchronized tasks, smart schedule, and document vault across all your devices.
          </p>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 space-y-2.5 animate-in fade-in">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-semibold leading-relaxed">{errorMsg}</span>
            </div>

            {/* If Unauthorized Domain Error from Firebase */}
            {unauthorizedDomain && (
              <div className="pt-2 border-t border-red-200 dark:border-red-800/80 space-y-2">
                <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-red-200 dark:border-red-900 text-[11px] space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                    <Globe className="w-3.5 h-3.5 text-[#3D75DE]" />
                    <span>How to Authorize Domain in Firebase:</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-[10px] leading-relaxed">
                    1. Go to <strong>Firebase Console &gt; Authentication &gt; Settings &gt; Authorized domains</strong>.<br />
                    2. Click <strong>Add domain</strong> and enter: <code className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px] text-[#3D75DE]">{unauthorizedDomain}</code>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGuestLogin}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-98"
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>Continue in Offline / Local Workspace Mode</span>
                </button>
              </div>
            )}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {restoreStatus && (
          <div className="mb-4 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-xs text-[#3D75DE] dark:text-blue-300 flex items-start gap-2 animate-in fade-in">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{restoreStatus}</span>
          </div>
        )}

        {/* Google 1-Click Sign-in */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 font-bold text-xs flex items-center justify-center gap-2.5 transition-colors shadow-2xs active:scale-98 disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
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
        </button>

        {/* Divider */}
        <div className="flex items-center my-4">
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
          <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            or with email
          </span>
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
        </div>

        {/* Email / Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-[#3D75DE] focus:ring-1 focus:ring-[#3D75DE]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-[#3D75DE] focus:ring-1 focus:ring-[#3D75DE]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#3D75DE] hover:bg-[#3264c2] text-white font-bold text-xs shadow-xs active:scale-98 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 mt-1"
          >
            {loading ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <span>{isRegister ? 'Create Account & Sync' : 'Sign In to AllSpace'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Toggle between Sign In / Sign Up */}
        <div className="mt-4 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setErrorMsg(null);
              setUnauthorizedDomain(null);
            }}
            className="text-[#3D75DE] dark:text-blue-400 font-bold hover:underline"
          >
            {isRegister
              ? 'Already have an account? Sign In'
              : "Don't have an account? Create one"}
          </button>

          <button
            type="button"
            onClick={handleGuestLogin}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium hover:underline flex items-center gap-1"
          >
            <Laptop className="w-3 h-3 text-slate-400" />
            <span>Guest Workspace</span>
          </button>
        </div>

        {/* Restore from backup file option */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Have an AllSpace backup file?
            </span>
            <label className="cursor-pointer text-[11px] font-bold text-[#3D75DE] dark:text-blue-400 hover:underline flex items-center gap-1">
              <Upload className="w-3 h-3" />
              Restore Backup
              <input
                type="file"
                accept=".json"
                onChange={handleBackupUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Privacy Note & Creator */}
        <div className="mt-4 text-center space-y-1.5">
          <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            End-to-end cloud persistence and device synchronization
          </p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            Created by{' '}
            <a
              href="https://www.linkedin.com/in/suhas-sridhara/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 dark:text-slate-400 font-semibold hover:text-[#3D75DE] dark:hover:text-blue-400 hover:underline transition-colors"
            >
              Suhas Sridhara
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

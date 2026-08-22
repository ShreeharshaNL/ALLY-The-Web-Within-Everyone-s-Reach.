import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { Shield, AlertCircle, Loader2, Mail, Lock, User as UserIcon } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

export const LoginPage: React.FC = () => {
  const { loginWithGoogleRedirect, login, register, user } = useAuth();
  const { preferences } = useAccessibility();
  const isLight = preferences?.theme === 'light';
  const navigate = useNavigate();
  const location = useLocation();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const from = location.state?.from || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [user, navigate, location]);

  const handleGoogleClick = async () => {
    setGoogleLoading(true);
    setErrorMsg(null);
    try {
      await loginWithGoogleRedirect();
    } catch (err: any) {
      setGoogleLoading(false);
      setErrorMsg(
        err.message?.includes('501') || err.message?.includes('not configured')
          ? 'Google Sign-In is not configured on this server. Please use email & password.'
          : err.message || 'Could not initialize Google Sign-In.',
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (isSignUp) {
        await register(email, password, fullName);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-transparent relative overflow-hidden font-sans">
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(16,185,129,0.08) 0%, transparent 70%)'
            : 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(16,185,129,0.15) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-md w-full space-y-6">
        {/* Brand Logo Highlighted */}
        <div className="text-center space-y-3 flex flex-col items-center">
          <div
            className={`p-2 rounded-2xl border shadow-xl backdrop-blur-md ${
              isLight
                ? 'bg-white/90 border-slate-200 shadow-slate-200'
                : 'bg-zinc-900/80 border-emerald-500/20 shadow-emerald-500/10'
            }`}
          >
            <BrandLogo size={52} />
          </div>

          <div>
            <h1
              className={`text-2xl font-black tracking-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isSignUp ? 'Create your ALLY account' : 'Welcome back to ALLY'}
            </h1>
            <p
              className={`mt-1 text-xs max-w-xs mx-auto leading-relaxed ${
                isLight ? 'text-slate-600' : 'text-zinc-400'
              }`}
            >
              The Web, Within Everyone's Reach.
            </p>
          </div>
        </div>

        {/* Card */}
        <div
          className={`backdrop-blur-xl border rounded-3xl p-8 space-y-5 shadow-2xl transition ${
            isLight
              ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/50'
              : 'bg-zinc-900/80 border-zinc-800 text-white shadow-2xl'
          }`}
        >
          {/* Error */}
          {errorMsg && (
            <div
              className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 border ${
                isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label
                  className={`text-xs font-bold uppercase tracking-wider font-mono ${
                    isLight ? 'text-slate-700' : 'text-zinc-300'
                  }`}
                  htmlFor="ally-full-name"
                >
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    id="ally-full-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 transition border ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                        : 'bg-zinc-950/70 border-zinc-700/80 text-white placeholder-zinc-500'
                    }`}
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                className={`text-xs font-bold uppercase tracking-wider font-mono ${
                  isLight ? 'text-slate-700' : 'text-zinc-300'
                }`}
                htmlFor="ally-email"
              >
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="ally-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 transition border ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                      : 'bg-zinc-950/70 border-zinc-700/80 text-white placeholder-zinc-500'
                  }`}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                className={`text-xs font-bold uppercase tracking-wider font-mono ${
                  isLight ? 'text-slate-700' : 'text-zinc-300'
                }`}
                htmlFor="ally-password"
              >
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="ally-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 transition border ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                      : 'bg-zinc-950/70 border-zinc-700/80 text-white placeholder-zinc-500'
                  }`}
                  required
                />
              </div>
            </div>

            <button
              id="ally-auth-submit"
              type="submit"
              disabled={loading || googleLoading}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSignUp ? 'Create ALLY Account' : 'Sign In'}</span>
            </button>
          </form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className={`w-full border-t ${isLight ? 'border-slate-200' : 'border-zinc-800'}`} />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-wider font-mono">
              <span
                className={`px-2.5 ${
                  isLight ? 'bg-white text-slate-500' : 'bg-zinc-900 text-zinc-500'
                }`}
              >
                Or continue with
              </span>
            </div>
          </div>

          {/* Google button */}
          <button
            id="ally-google-signin"
            onClick={handleGoogleClick}
            disabled={loading || googleLoading}
            className={`w-full py-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-3 transition ${
              isLight
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
                : 'border-zinc-700 bg-zinc-950 hover:bg-zinc-800 text-zinc-200'
            }`}
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            )}
            <span>Sign in with Google</span>
          </button>

          {/* Toggle */}
          <p className={`text-center text-xs ${isLight ? 'text-slate-600' : 'text-zinc-500'}`}>
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <button
              onClick={() => { setIsSignUp(!isSignUp); setErrorMsg(null); }}
              className="text-emerald-500 hover:text-emerald-400 font-bold transition-colors"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>

        {/* Security badge */}
        <div
          className={`flex items-center justify-center gap-2 text-[11px] font-mono ${
            isLight ? 'text-slate-500' : 'text-zinc-500'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-emerald-500" />
          <span>Local SQLite / JWT Secure Authentication</span>
        </div>
      </div>
    </div>
  );
};

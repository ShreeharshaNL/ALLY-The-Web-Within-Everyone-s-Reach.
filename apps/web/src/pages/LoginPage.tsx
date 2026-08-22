import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Shield, AlertCircle, Loader2, Mail, Lock, User as UserIcon, Sparkles } from 'lucide-react';

/**
 * LoginPage — DayNight Studio aesthetic (dark-first, zinc-950, emerald accents).
 * Spec §4: bg-zinc-950, inputs: bg-white/5 border-white/10 focus:ring-emerald-500,
 * buttons: bg-emerald-600 hover:bg-emerald-500 shadow-glow-emerald
 */
export const LoginPage: React.FC = () => {
  const { loginWithGoogleRedirect, login, user } = useAuth();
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
    if (!email || !password || (isSignUp && !fullName)) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      if (isSignUp) {
        // Register directly using api.auth.register to prevent automatic login
        await api.auth.register(email, password, fullName);
        // Remove token saved in localStorage by api.auth.register
        localStorage.removeItem('relay_token');
        // Clear all form inputs
        setEmail('');
        setPassword('');
        setFullName('');
        // Toggle view to Sign In
        setIsSignUp(false);
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-950 relative overflow-hidden">
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(5,150,105,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-md w-full space-y-6">
        {/* Brand */}
        <div className="text-center space-y-4">
          <div className="mx-auto w-fit">
            <div
              className="relative flex items-center justify-center"
              style={{ width: 72, height: 72 }}
            >
              <img
                src="/image.png"
                alt="ALLY Logo"
                className="h-16 w-auto object-contain rounded-2xl logo-adaptive"
                style={{ filter: 'none' }}
                onError={e => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                  (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                }}
              />
              {/* Fallback icon */}
              <div
                className="hidden items-center justify-center rounded-2xl text-white text-2xl font-black"
                style={{
                  width: 64,
                  height: 64,
                  background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
                  boxShadow: '0 0 24px rgba(5,150,105,0.35)',
                }}
              >
                ✦
              </div>
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-zinc-100 tracking-tight">
              {isSignUp ? 'Create your ALLY account' : 'Welcome back to ALLY'}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500 max-w-xs mx-auto leading-relaxed">
              The Web, Within Everyone's Reach.
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="glass-panel p-8 space-y-5">

          {/* Error */}
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-3.5 rounded-xl text-sm flex items-start gap-2.5 animate-fade-in-up">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="input-label" htmlFor="ally-full-name">Full Name</label>
                <div className="relative">
                  <span
                    className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500 pointer-events-none"
                    style={{ pointerEvents: 'none' }}
                  >
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    id="ally-full-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4"
                    style={{ paddingLeft: '2.5rem' }}
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="input-label" htmlFor="ally-email">Email Address</label>
              <div className="relative">
                <span
                  className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500 pointer-events-none"
                  style={{ pointerEvents: 'none' }}
                >
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="ally-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="input-label" htmlFor="ally-password">Password</label>
              <div className="relative">
                <span
                  className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500 pointer-events-none"
                  style={{ pointerEvents: 'none' }}
                >
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="ally-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
              </div>
            </div>

            <button
              id="ally-auth-submit"
              type="submit"
              disabled={loading || googleLoading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
            </button>
          </form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/[0.07]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-zinc-900 px-2.5 text-zinc-600">Or continue with</span>
            </div>
          </div>

          {/* Google button */}
          <button
            id="ally-google-signin"
            onClick={handleGoogleClick}
            disabled={loading || googleLoading}
            className="btn-ghost w-full flex items-center justify-center gap-3 py-3"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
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
          <p className="text-center text-xs text-zinc-600">
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <button
              onClick={() => { setIsSignUp(!isSignUp); setErrorMsg(null); }}
              className="text-emerald-500 hover:text-emerald-400 font-semibold transition-colors"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-700">
          <Shield className="w-3.5 h-3.5 text-emerald-800" />
          <span>JWT Authentication · bcrypt Password Hashing</span>
        </div>
      </div>
    </div>
  );
};

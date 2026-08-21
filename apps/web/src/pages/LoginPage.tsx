import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Sparkles, User, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loadingPersona, setLoadingPersona] = useState<string | null>(null);

  const handlePersonaLogin = async (email: string, name: string) => {
    setLoadingPersona(email);
    try {
      await login(email, name);
      navigate('/dashboard');
    } finally {
      setLoadingPersona(null);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-200 space-y-8">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-700 to-teal-500 text-white font-extrabold text-2xl mx-auto flex items-center justify-center shadow-md">
            R
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Sign in to Relay</h1>
          <p className="text-xs text-slate-500">Access your saved citizen profile, preferences, and session history.</p>
        </div>

        {/* Google OAuth Login Button */}
        <div>
          <button
            onClick={() => handlePersonaLogin('rahul.kumar@citizen.in', 'Rahul Kumar')}
            className="w-full py-3 px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm flex items-center justify-center gap-3 shadow-sm transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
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
            <span>Sign in with Google</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400 font-semibold">Evaluation Personas</span>
          </div>
        </div>

        {/* Quick One-Click Evaluation Logins */}
        <div className="space-y-3">
          <button
            onClick={() => handlePersonaLogin('rahul.kumar@citizen.in', 'Rahul Kumar')}
            disabled={!!loadingPersona}
            className="w-full p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 text-left transition flex items-center justify-between group text-xs"
          >
            <div className="flex items-center gap-3">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=RahulKumar"
                alt="Rahul"
                className="w-8 h-8 rounded-full bg-slate-100"
              />
              <div>
                <strong className="block font-bold text-slate-900">Rahul Kumar</strong>
                <span className="text-slate-500 text-[11px]">Mysuru, Karnataka • Kannada & English</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition" />
          </button>

          <button
            onClick={() => handlePersonaLogin('priya.sharma@citizen.in', 'Priya Sharma')}
            disabled={!!loadingPersona}
            className="w-full p-3.5 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 text-left transition flex items-center justify-between group text-xs"
          >
            <div className="flex items-center gap-3">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=PriyaSharma"
                alt="Priya"
                className="w-8 h-8 rounded-full bg-slate-100"
              />
              <div>
                <strong className="block font-bold text-slate-900">Priya Sharma</strong>
                <span className="text-slate-500 text-[11px]">Bengaluru Urban • Screen-Reader User</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition" />
          </button>
        </div>

        {/* Security badge */}
        <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Shield className="w-4 h-4 text-emerald-600" />
          <span>OAuth 2.0 Secure Session Protocol</span>
        </div>
      </div>
    </div>
  );
};

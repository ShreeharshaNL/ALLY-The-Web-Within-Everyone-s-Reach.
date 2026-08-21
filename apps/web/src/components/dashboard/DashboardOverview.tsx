import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { api } from '../../services/api';
import { User, Shield, Mic, CheckCircle2, Chrome, ArrowRight, Clock, FileText, Globe } from 'lucide-react';
import { TaskSessionLog } from '@relay/shared-types';

export const DashboardOverview: React.FC = () => {
  const { user, profile } = useAuth();
  const { preferences, toggleLanguage, speak } = useAccessibility();
  const [sessions, setSessions] = useState<TaskSessionLog[]>([]);
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  useEffect(() => {
    api.tasks.list().then(setSessions).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-800 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-200 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Relay Assistant Ready</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {isKannada ? `ನಮಸ್ಕಾರ, ${user?.full_name || 'ಬಳಕೆದಾರರೇ'}!` : `Welcome back, ${user?.full_name || 'User'}!`}
            </h1>
            <p className="text-emerald-100 text-sm max-w-xl">
              {isKannada
                ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಪ್ರವೇಶಸಾಧ್ಯತಾ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಇಲ್ಲಿ ನಿರ್ವಹಿಸಿ. ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಸಂಪೂರ್ಣ ರಕ್ಷಣೆಯೊಂದಿಗೆ ಉಳಿಸಲಾಗಿದೆ.'
                : 'Your accessibility profile is ready. Saved fields can be automatically filled on supported portals with your explicit confirmation.'}
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              to="/demo"
              className="px-5 py-3 rounded-2xl bg-white text-emerald-900 font-bold text-xs shadow-md hover:bg-emerald-50 transition flex items-center gap-2"
            >
              <span>{isKannada ? 'ಡೆಮೊ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ' : 'Launch Citizen Demo'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats & Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active Language */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Active Language
            </span>
            <strong className="text-lg font-bold text-slate-900">
              {isKannada ? 'ಕನ್ನಡ (Kannada)' : 'English (India)'}
            </strong>
          </div>
          <button
            onClick={toggleLanguage}
            className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-100 transition"
            title="Switch Language"
          >
            <Globe className="w-5 h-5" />
          </button>
        </div>

        {/* Card 2: Voice Rate */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Speech Speed
            </span>
            <strong className="text-lg font-bold text-slate-900">{preferences.voiceSpeed}x</strong>
          </div>
          <Link
            to="/accessibility"
            className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-100 transition"
          >
            <Mic className="w-5 h-5" />
          </Link>
        </div>

        {/* Card 3: Profile Status */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Saved Profile
            </span>
            <strong className="text-lg font-bold text-emerald-700">
              {profile?.fullName ? '8 Fields Ready' : 'Needs Setup'}
            </strong>
          </div>
          <Link
            to="/profile"
            className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center hover:bg-amber-100 transition"
          >
            <User className="w-5 h-5" />
          </Link>
        </div>

        {/* Card 4: Privacy & Anti-Bypass */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Privacy Guard
            </span>
            <strong className="text-lg font-bold text-slate-900">Active & Masked</strong>
          </div>
          <Link
            to="/privacy"
            className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center hover:bg-teal-100 transition"
          >
            <Shield className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Extension Installation Status & Shortcut Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Chrome className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900">Chrome Extension Companion</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Load <code className="bg-slate-100 px-1 py-0.5 rounded text-emerald-800 font-mono">apps/extension/dist</code> into Chrome to enable in-page speech on any government portal.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <kbd className="px-3 py-1.5 bg-slate-100 border border-slate-300 rounded-xl font-mono text-xs font-bold shadow-sm">
            Alt + R
          </kbd>
          <span className="text-xs text-slate-500">to activate in-page</span>
        </div>
      </div>

      {/* Recent Assisted Sessions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-700" />
            <h3 className="font-bold text-base text-slate-900">Recent Assisted Sessions</h3>
          </div>
          <Link to="/sessions" className="text-xs font-bold text-emerald-700 hover:text-emerald-800">
            View All Logs →
          </Link>
        </div>

        {sessions.length > 0 ? (
          <div className="space-y-3">
            {sessions.slice(0, 4).map((s: any) => (
              <div
                key={s.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              >
                <div>
                  <strong className="font-bold text-slate-900">{s.goal}</strong>
                  <div className="text-slate-500 text-[11px] mt-0.5">{s.url}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                    {s.status}
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    {new Date(s.created_at || s.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 text-xs">
            No previous sessions recorded. Open the <Link to="/demo" className="text-emerald-700 font-bold underline">Citizen Demo Portal</Link> to start your first assisted task.
          </div>
        )}
      </div>
    </div>
  );
};

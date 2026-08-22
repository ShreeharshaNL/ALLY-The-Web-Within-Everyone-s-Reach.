import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { api } from '../../services/api';
import { Shield, Lock, EyeOff, Trash2, Download, Check, AlertOctagon } from 'lucide-react';
import { PrivacySettings } from '@relay/shared-types';
import { motion } from 'framer-motion';

export const PrivacyCenter: React.FC = () => {
  const { profile } = useAuth();
  const { preferences } = useAccessibility();
  const isLight = preferences?.theme === 'light';

  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    allowLocalProfileCache: true,
    maskSensitiveLogs: true,
    collectAnalytics: false,
    autoDeleteSessionAfterHours: 24
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    api.privacy.get().then(setPrivacySettings).catch(() => {});
  }, []);

  const handleToggle = async (key: keyof PrivacySettings) => {
    const next = { ...privacySettings, [key]: !privacySettings[key] };
    setPrivacySettings(next);
    await api.privacy.update(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleExportData = () => {
    const data = {
      profile,
      privacySettings,
      exportedAt: new Date().toISOString(),
      compliance: 'India DPDP Act & GDPR Ready'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ally-citizen-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const handleDeleteAllData = async () => {
    if (confirm('WARNING: This will permanently delete your ALLY profile, session history, and preferences. Continue?')) {
      await api.privacy.deleteAllData();
      window.location.href = '/login';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={`rounded-2xl shadow-xl p-8 space-y-8 font-sans backdrop-blur-xl border transition ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/50'
          : 'bg-zinc-900/60 border-white/10 text-white shadow-xl'
      }`}
    >
      {/* Header */}
      <div className={`border-b pb-4 ${isLight ? 'border-slate-200' : 'border-zinc-800/80'}`}>
        <h2 className={`text-xl font-bold ${isLight ? 'text-slate-900' : 'text-zinc-100'}`}>
          Privacy & Transparency Center
        </h2>
        <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
          Control your data footprint, configure PII redaction, and audit what information ALLY accesses.
        </p>
      </div>

      {savedNotice && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            isLight
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}
        >
          <Check className="w-4 h-4 text-emerald-500" /> Privacy settings updated.
        </div>
      )}

      {/* Security Architecture Guarantees */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className={`p-4 rounded-xl border text-xs space-y-1.5 ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-800'
              : 'bg-zinc-950/40 border-zinc-800/80 text-zinc-100'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-emerald-500" />
            <span>Zero CAPTCHA / OTP Bypass</span>
          </div>
          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
            ALLY strictly never attempts to circumvent website security challenges or authentication gates.
          </p>
        </div>

        <div
          className={`p-4 rounded-xl border text-xs space-y-1.5 ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-800'
              : 'bg-zinc-950/40 border-zinc-800/80 text-zinc-100'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            <EyeOff className="w-4 h-4 text-emerald-500" />
            <span>PII Redacted in Logs</span>
          </div>
          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
            Phones, emails, and Aadhaar numbers are masked in all session records and debugging traces.
          </p>
        </div>

        <div
          className={`p-4 rounded-xl border text-xs space-y-1.5 ${
            isLight
              ? 'bg-slate-50 border-slate-200 text-slate-800'
              : 'bg-zinc-950/40 border-zinc-800/80 text-zinc-100'
          }`}
        >
          <div className="font-bold flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span>Client-Side Resolution</span>
          </div>
          <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
            Personal profile data is resolved locally on your machine, never sent in bulk to external models.
          </p>
        </div>
      </motion.div>

      {/* Privacy Toggles */}
      <motion.div
        variants={itemVariants}
        className={`space-y-4 pt-4 border-t ${
          isLight ? 'border-slate-200' : 'border-zinc-800/80'
        }`}
      >
        <h3 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-zinc-200'}`}>
          Privacy Preferences
        </h3>

        <label
          className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
            isLight
              ? 'bg-slate-50 hover:bg-slate-100 border-slate-200'
              : 'bg-zinc-950/30 hover:bg-zinc-950/50 border-zinc-850'
          }`}
        >
          <div>
            <strong className={`block text-xs font-bold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>
              Mask Sensitive Values in Audit Logs
            </strong>
            <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
              Automatically masks 10-digit phone numbers and email addresses.
            </span>
          </div>
          <input
            type="checkbox"
            checked={privacySettings.maskSensitiveLogs}
            onChange={() => handleToggle('maskSensitiveLogs')}
            className="w-5 h-5 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
          />
        </label>

        <label
          className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
            isLight
              ? 'bg-slate-50 hover:bg-slate-100 border-slate-200'
              : 'bg-zinc-950/30 hover:bg-zinc-950/50 border-zinc-850'
          }`}
        >
          <div>
            <strong className={`block text-xs font-bold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>
              Allow Local Extension Profile Cache
            </strong>
            <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
              Enables the ALLY Chrome Extension to pre-fill fields without network latency.
            </span>
          </div>
          <input
            type="checkbox"
            checked={privacySettings.allowLocalProfileCache}
            onChange={() => handleToggle('allowLocalProfileCache')}
            className="w-5 h-5 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
          />
        </label>
      </motion.div>

      {/* Data Export & GDPR Purge */}
      <motion.div
        variants={itemVariants}
        className={`pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isLight ? 'border-slate-200' : 'border-zinc-800/80'
        }`}
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleExportData}
          className={`w-full sm:w-auto px-5 py-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
              : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-700/80 text-zinc-200'
          }`}
        >
          <Download className="w-4 h-4" /> Export My Profile & Settings (JSON)
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDeleteAllData}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold transition flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4 text-rose-500" /> Delete All My Data & Account
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

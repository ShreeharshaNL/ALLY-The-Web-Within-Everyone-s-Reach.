import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Shield, Lock, EyeOff, Trash2, Download, Check, AlertOctagon } from 'lucide-react';
import { PrivacySettings } from '@relay/shared-types';
import { motion } from 'framer-motion';

export const PrivacyCenter: React.FC = () => {
  const { profile } = useAuth();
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
    a.download = `relay-citizen-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const handleDeleteAllData = async () => {
    if (confirm('WARNING: This will permanently delete your Relay profile, session history, and preferences. Continue?')) {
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
      className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl shadow-xl border border-white/10 p-8 space-y-8 text-white"
    >
      {/* Header */}
      <div className="border-b border-zinc-800/80 pb-4">
        <h2 className="text-xl font-bold text-zinc-100">Privacy & Transparency Center</h2>
        <p className="text-xs text-zinc-450 mt-0.5">
          Control your data footprint, configure PII redaction, and audit what information Relay accesses.
        </p>
      </div>

      {savedNotice && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" /> Privacy settings updated.
        </div>
      )}

      {/* Security Architecture Guarantees */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 text-xs space-y-1.5">
          <div className="font-bold text-zinc-100 flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>Zero CAPTCHA / OTP Bypass</span>
          </div>
          <p className="text-zinc-450 text-[11px] leading-relaxed">
            Relay strictly never attempts to circumvent website security challenges or authentication gates.
          </p>
        </div>

        <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 text-xs space-y-1.5">
          <div className="font-bold text-zinc-100 flex items-center gap-1.5">
            <EyeOff className="w-4 h-4 text-emerald-400" />
            <span>PII Redacted in Logs</span>
          </div>
          <p className="text-zinc-450 text-[11px] leading-relaxed">
            Phones, emails, and Aadhaar numbers are masked in all session records and debugging traces.
          </p>
        </div>

        <div className="bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/80 text-xs space-y-1.5">
          <div className="font-bold text-zinc-100 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Client-Side Resolution</span>
          </div>
          <p className="text-zinc-450 text-[11px] leading-relaxed">
            Personal profile data is resolved locally on your machine, never sent in bulk to LLM models.
          </p>
        </div>
      </motion.div>

      {/* Privacy Toggles */}
      <motion.div variants={itemVariants} className="space-y-4 pt-4 border-t border-zinc-800/80">
        <h3 className="text-sm font-bold text-zinc-200">Privacy Preferences</h3>

        <label className="flex items-center justify-between p-4 rounded-xl border border-zinc-850 bg-zinc-950/30 hover:bg-zinc-950/50 cursor-pointer transition">
          <div>
            <strong className="block text-xs font-bold text-zinc-250">Mask Sensitive Values in Audit Logs</strong>
            <span className="text-[11px] text-zinc-400">Automatically masks 10-digit phone numbers and email addresses.</span>
          </div>
          <input
            type="checkbox"
            checked={privacySettings.maskSensitiveLogs}
            onChange={() => handleToggle('maskSensitiveLogs')}
            className="w-5 h-5 rounded text-emerald-500 accent-emerald-500 bg-zinc-900 border-zinc-700"
          />
        </label>

        <label className="flex items-center justify-between p-4 rounded-xl border border-zinc-850 bg-zinc-950/30 hover:bg-zinc-950/50 cursor-pointer transition">
          <div>
            <strong className="block text-xs font-bold text-zinc-250">Allow Local Extension Profile Cache</strong>
            <span className="text-[11px] text-zinc-400">Enables the Relay Chrome Extension to pre-fill fields without network latency.</span>
          </div>
          <input
            type="checkbox"
            checked={privacySettings.allowLocalProfileCache}
            onChange={() => handleToggle('allowLocalProfileCache')}
            className="w-5 h-5 rounded text-emerald-500 accent-emerald-500 bg-zinc-900 border-zinc-700"
          />
        </label>
      </motion.div>

      {/* Data Export & GDPR Purge */}
      <motion.div 
        variants={itemVariants} 
        className="pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleExportData}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-zinc-700/80 bg-zinc-950 hover:bg-zinc-900 text-xs font-bold text-zinc-200 transition flex items-center justify-center gap-2 shadow-sm"
        >
          <Download className="w-4 h-4" /> Export My Profile & Settings (JSON)
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDeleteAllData}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/40 border border-rose-900/30 text-rose-300 text-xs font-bold transition flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4 text-rose-450" /> Delete All My Data & Account
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Shield, Lock, EyeOff, Trash2, Download, Check, AlertOctagon } from 'lucide-react';
import { PrivacySettings } from '@relay/shared-types';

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

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
      {/* Header */}
      <div className="border-b pb-4">
        <h2 className="text-xl font-bold text-slate-900">Privacy & Transparency Center</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Control your data footprint, configure PII redaction, and audit what information Relay accesses.
        </p>
      </div>

      {savedNotice && (
        <div className="bg-emerald-100 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> Privacy settings updated.
        </div>
      )}

      {/* Security Architecture Guarantees */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1.5">
          <div className="font-bold text-slate-900 flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-emerald-700" />
            <span>Zero CAPTCHA / OTP Bypass</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Relay strictly never attempts to circumvent website security challenges or authentication gates.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1.5">
          <div className="font-bold text-slate-900 flex items-center gap-1.5">
            <EyeOff className="w-4 h-4 text-emerald-700" />
            <span>PII Redacted in Logs</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Phones, emails, and Aadhaar numbers are masked in all session records and debugging traces.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1.5">
          <div className="font-bold text-slate-900 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-700" />
            <span>Client-Side Resolution</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Personal profile data is resolved locally on your machine, never sent in bulk to LLM models.
          </p>
        </div>
      </div>

      {/* Privacy Toggles */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <h3 className="text-sm font-bold text-slate-900">Privacy Preferences</h3>

        <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/50 cursor-pointer">
          <div>
            <strong className="block text-xs font-bold text-slate-900">Mask Sensitive Values in Audit Logs</strong>
            <span className="text-[11px] text-slate-500">Automatically masks 10-digit phone numbers and email addresses.</span>
          </div>
          <input
            type="checkbox"
            checked={privacySettings.maskSensitiveLogs}
            onChange={() => handleToggle('maskSensitiveLogs')}
            className="w-5 h-5 rounded text-emerald-600 accent-emerald-600"
          />
        </label>

        <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100/50 cursor-pointer">
          <div>
            <strong className="block text-xs font-bold text-slate-900">Allow Local Extension Profile Cache</strong>
            <span className="text-[11px] text-slate-500">Enables the Relay Chrome Extension to pre-fill fields without network latency.</span>
          </div>
          <input
            type="checkbox"
            checked={privacySettings.allowLocalProfileCache}
            onChange={() => handleToggle('allowLocalProfileCache')}
            className="w-5 h-5 rounded text-emerald-600 accent-emerald-600"
          />
        </label>
      </div>

      {/* Data Export & GDPR Purge */}
      <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          onClick={handleExportData}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 transition flex items-center justify-center gap-2 shadow-sm"
        >
          <Download className="w-4 h-4" /> Export My Profile & Settings (JSON)
        </button>

        <button
          onClick={handleDeleteAllData}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" /> Delete All My Data & Account
        </button>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { StorageManager } from '../storage/storage_manager';
import { AccessibilityPreferences } from '@relay/shared-types';

const OptionsApp: React.FC = () => {
  const [apiUrl, setApiUrl] = useState<string>('http://localhost:8000/api/v1');
  const [preferences, setPreferences] = useState<AccessibilityPreferences>({
    highContrast: false,
    largeText: false,
    voiceSpeed: 1.0,
    voicePitch: 1.0,
    preferredSpeechLang: 'en-IN',
    autoReadPageOnLoad: false,
    showFocusRing: true,
    focusRingColor: '#f59e0b',
    audioFeedbackEnabled: true,
    keyboardShortcutsEnabled: true
  });
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  useEffect(() => {
    StorageManager.getApiUrl().then(setApiUrl);
    StorageManager.getPreferences().then(setPreferences);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await StorageManager.saveApiUrl(apiUrl);
    await StorageManager.savePreferences(preferences);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Relay Extension Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Configure voice parameters, language preferences, and API connectivity.</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
          R
        </div>
      </div>

      {savedNotice && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
          ✓ Settings saved successfully!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Backend API Configuration */}
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Relay API Endpoint URL
          </label>
          <input
            type="url"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono text-sm"
            placeholder="http://localhost:8000/api/v1"
            required
          />
          <p className="text-xs text-slate-500 mt-1">Default local backend is http://localhost:8000/api/v1</p>
        </div>

        {/* Speech & Language Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Preferred Speech Language
            </label>
            <select
              value={preferences.preferredSpeechLang}
              onChange={(e) => setPreferences({ ...preferences, preferredSpeechLang: e.target.value as any })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium bg-white"
            >
              <option value="en-IN">English (India) — en-IN</option>
              <option value="kn-IN">Kannada (ಕನ್ನಡ) — kn-IN</option>
              <option value="hi-IN">Hindi (हिन्दी) — hi-IN</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Voice Speed ({preferences.voiceSpeed}x)
            </label>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={preferences.voiceSpeed}
              onChange={(e) => setPreferences({ ...preferences, voiceSpeed: parseFloat(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600 mt-3"
            />
          </div>
        </div>

        {/* Accessibility Display Options */}
        <div className="space-y-3 pt-4 border-t">
          <h2 className="text-base font-semibold text-slate-900">Accessibility Display Preferences</h2>

          <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.highContrast}
              onChange={(e) => setPreferences({ ...preferences, highContrast: e.target.checked })}
              className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
            />
            <div>
              <div className="text-sm font-medium text-slate-800">Enable High Contrast Mode by Default</div>
              <div className="text-xs text-slate-500">Increases border contrast and outlines interactive fields.</div>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.showFocusRing}
              onChange={(e) => setPreferences({ ...preferences, showFocusRing: e.target.checked })}
              className="w-4 h-4 rounded text-emerald-600 accent-emerald-600"
            />
            <div>
              <div className="text-sm font-medium text-slate-800">Show Glowing Focus Ring during Form Navigation</div>
              <div className="text-xs text-slate-500">Highlights active input field with high-visibility amber indicator.</div>
            </div>
          </label>
        </div>

        {/* Keyboard Shortcuts Summary */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Keyboard Shortcuts</div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-700">Activate In-Page Relay Assistant</span>
            <kbd className="px-2.5 py-1 bg-white border border-slate-300 rounded-md font-mono text-xs shadow-sm">Alt + R</kbd>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-700">Toggle Voice Microphone</span>
            <kbd className="px-2.5 py-1 bg-white border border-slate-300 rounded-md font-mono text-xs shadow-sm">Alt + V</kbd>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md transition"
          >
            Save Extension Settings
          </button>
        </div>
      </form>
    </div>
  );
};

const rootEl = document.getElementById('options-root');
if (rootEl) {
  createRoot(rootEl).render(<OptionsApp />);
}

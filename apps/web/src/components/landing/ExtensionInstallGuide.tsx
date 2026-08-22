import React, { useState } from 'react';
import { Chrome, Copy, Check } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const ExtensionInstallGuide: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const isLight = preferences.theme === 'light';

  const [copied, setCopied] = useState(false);
  const extensionPath = `c:\\SHNL\\CodeFury\\apps\\extension\\dist`;

  const copyPath = () => {
    navigator.clipboard.writeText(extensionPath);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    {
      step: '1',
      title: isKannada ? 'Chrome Extensions ತೆರೆಯಿರಿ' : 'Open Extensions Page',
      desc: isKannada ? 'ಬ್ರೌಸರ್ ವಿಳಾಸ ಪಟ್ಟಿಯಲ್ಲಿ chrome://extensions ಎಂದು ಟೈಪ್ ಮಾಡಿ.' : 'Navigate to chrome://extensions in Google Chrome'
    },
    {
      step: '2',
      title: isKannada ? 'Developer Mode ಆನ್ ಮಾಡಿ' : 'Enable Developer Mode',
      desc: isKannada ? 'ಮೇಲಿನ ಬಲ ಮೂಲೆಯಲ್ಲಿರುವ ಡೆವಲಪರ್ ಮೋಡ್ ಟಾಗಲ್ ಆನ್ ಮಾಡಿ.' : 'Toggle the switch in the top-right corner of the extensions tab'
    },
    {
      step: '3',
      title: isKannada ? 'Load unpacked ಆಯ್ಕೆಮಾಡಿ' : 'Click "Load unpacked"',
      desc: isKannada ? 'ಬಿಲ್ಡ್ ಮಾಡಲಾದ apps/extension/dist ಫೋಲ್ಡರ್ ಅನ್ನು ಆಯ್ಕೆಮಾಡಿ.' : 'Select the built apps/extension/dist directory on your machine'
    }
  ];

  return (
    <section
      className={`py-20 border-b transition-colors ${
        isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#030712] border-slate-800 text-white'
      }`}
      id="install"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold ${
              isLight
                ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                : 'bg-emerald-950 border border-emerald-800 text-emerald-400'
            }`}
          >
            <Chrome className="w-3.5 h-3.5" />
            <span>CHROME EXTENSION (MANIFEST V3)</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            {isKannada ? 'Chrome ನಲ್ಲಿ ಅಲೈ (ALLY) ವಿಸ್ತರಣೆ ಲೋಡ್ ಮಾಡುವುದು ಹೇಗೆ?' : 'Load ALLY Extension in Chrome'}
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {isKannada
              ? 'ಕೆಳಗಿನ 3 ಸರಳ ಹಂತಗಳೊಂದಿಗೆ ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಯಾವುದೇ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಅಲೈ ವಿಸ್ತರಣೆಯನ್ನು ಬಳಸಿ.'
              : 'Test ALLY directly on Google Forms, state portals, and public digital applications.'}
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-6 border transition flex flex-col justify-between ${
                isLight
                  ? 'bg-slate-50 border-slate-200 shadow-sm hover:border-emerald-500'
                  : 'bg-slate-900/80 border-slate-800 hover:border-emerald-500/40'
              }`}
            >
              <div className="space-y-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 text-black font-black text-xs flex items-center justify-center">
                  {s.step}
                </div>
                <h3 className="font-bold text-base">{s.title}</h3>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Extension Directory Path Snippet */}
        <div
          className={`max-w-3xl mx-auto border rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs ${
            isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-950 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="text-emerald-500 font-bold">Dist Path:</span>
            <span className={`truncate ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>{extensionPath}</span>
          </div>
          <button
            onClick={copyPath}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shrink-0 border ${
              isLight
                ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Path Copied!' : 'Copy Path'}</span>
          </button>
        </div>

        {/* Keyboard shortcut reminder banner */}
        <div
          className={`max-w-2xl mx-auto rounded-3xl p-6 text-center shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 border ${
            isLight
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-white'
          }`}
        >
          <div className="text-left space-y-0.5">
            <h4 className="font-bold text-sm text-emerald-700 dark:text-emerald-400">Universal In-Page Shortcuts</h4>
            <p className={`text-xs ${isLight ? 'text-emerald-800' : 'text-zinc-400'}`}>
              Trigger ALLY on any open web form or Google Form.
            </p>
          </div>
          <div className="flex gap-4 items-center shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-[11px] text-zinc-350">Alt</kbd>
              <span className="text-zinc-500 text-[10px]">+</span>
              <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-[11px] text-emerald-450 font-bold">R</kbd>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-[11px] text-zinc-355">Alt</kbd>
              <span className="text-zinc-500 text-[10px]">+</span>
              <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-[11px] text-emerald-450 font-bold">V</kbd>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

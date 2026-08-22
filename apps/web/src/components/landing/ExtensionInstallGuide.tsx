import React, { useState } from 'react';
import { Chrome, Copy, Check, Github, Download, ExternalLink } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const ExtensionInstallGuide: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const isLight = preferences.theme === 'light';

  const [copiedClone, setCopiedClone] = useState(false);
  const [copiedPath, setCopiedPath] = useState(false);

  const githubUrl = 'https://github.com/ShreeharshaNL/ally-extension';
  const gitCloneCmd = 'git clone https://github.com/ShreeharshaNL/ally-extension.git';
  const localDistPath = 'c:\\SHNL\\CodeFury\\apps\\extension\\dist';

  const copyCloneCmd = () => {
    navigator.clipboard.writeText(gitCloneCmd);
    setCopiedClone(true);
    setTimeout(() => setCopiedClone(false), 2000);
  };

  const copyPath = () => {
    navigator.clipboard.writeText(localDistPath);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const steps = [
    {
      step: '1',
      title: isKannada ? '1. ವಿಸ್ತರಣೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ' : '1. Get Extension Files',
      desc: isKannada
        ? 'ಗಿಟ್‌ಹಬ್‌ನಿಂದ ಕೋಡ್ ಕ್ಲೋನ್ ಮಾಡಿ ಅಥವಾ ಜಿಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.'
        : 'Clone repository or download the ZIP from GitHub.'
    },
    {
      step: '2',
      title: isKannada ? '2. Chrome Extensions ತೆರೆಯಿರಿ' : '2. Open Chrome Extensions',
      desc: isKannada
        ? 'ಬ್ರೌಸರ್‌ನಲ್ಲಿ chrome://extensions ತೆರೆದು Developer mode ಆನ್ ಮಾಡಿ.'
        : 'Go to chrome://extensions and enable Developer mode (top right).'
    },
    {
      step: '3',
      title: isKannada ? '3. Load Unpacked ಆಯ್ಕೆಮಾಡಿ' : '3. Load Unpacked',
      desc: isKannada
        ? 'Load unpacked ಬಟನ್ ಒತ್ತಿ, apps/extension/dist ಫೋಲ್ಡರ್ ಆಯ್ಕೆಮಾಡಿ.'
        : 'Click "Load unpacked" and select the apps/extension/dist folder.'
    },
    {
      step: '4',
      title: isKannada ? '4. Google Form ನಲ್ಲಿ ಬಳಸಿ' : '4. Use on Any Form',
      desc: isKannada
        ? 'ಯಾವುದೇ ಗೂಗಲ್ ಫಾರ್ಮ್ ತೆರೆದು Alt+R ಅಥವಾ Alt+V ಒತ್ತಿ ಮಾತನಾಡಿ.'
        : 'Open any Google Form or citizen portal and press Alt+R or Alt+V.'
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
        <div className="text-center max-w-3xl mx-auto space-y-4">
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
            {isKannada ? 'ALLY Chrome ವಿಸ್ತರಣೆ ಡೌನ್‌ಲೋಡ್ ಮತ್ತು ಬಳಕೆ' : 'Download & Install ALLY Chrome Extension'}
          </h2>
          
          <p className={`text-sm sm:text-base leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {isKannada
              ? 'ಗಿಟ್‌ಹಬ್‌ನಿಂದ ವಿಸ್ತರಣೆಯನ್ನು ಪಡೆದು ನಿಮ್ಮ ಗೂಗಲ್ ಫಾರ್ಮ್‌ಗಳು ಮತ್ತು ಸಾರ್ವಜನಿಕ ಪೋರ್ಟಲ್‌ಗಳಲ್ಲಿ ಲೈವ್ ಆಗಿ ಬಳಸಿ.'
              : 'Download the extension directly from GitHub and test on any live Google Form or citizen application.'}
          </p>

          {/* GitHub CTA Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2.5 transition transform hover:-translate-y-0.5"
            >
              <Github className="w-4 h-4" />
              <span>{isKannada ? 'GitHub ನಲ್ಲಿ ವಿಸ್ತರಣೆ ಪಡೆಯಿರಿ' : 'View Extension on GitHub'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <a
              href={`${githubUrl}/archive/refs/heads/main.zip`}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-5 py-3 rounded-xl border font-bold text-xs flex items-center gap-2 transition ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white'
              }`}
            >
              <Download className="w-4 h-4 text-emerald-500" />
              <span>{isKannada ? 'ZIP ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ' : 'Download ZIP'}</span>
            </a>
          </div>
        </div>

        {/* Command & Path Boxes */}
        <div className="max-w-2xl mx-auto space-y-3 font-mono text-xs">
          {/* Git Clone Command Box */}
          <div
            className={`border rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm ${
              isLight ? 'bg-slate-50 border-slate-300' : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="text-emerald-500 font-bold">$</span>
              <span className={`truncate ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>{gitCloneCmd}</span>
            </div>
            <button
              onClick={copyCloneCmd}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shrink-0 border ${
                isLight
                  ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
              }`}
            >
              {copiedClone ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedClone ? 'Copied!' : 'Copy Clone Command'}</span>
            </button>
          </div>

          {/* Extension Dist Path Box */}
          <div
            className={`border rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm ${
              isLight ? 'bg-slate-50 border-slate-300' : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="text-amber-500 font-bold">Unpacked Path:</span>
              <span className={`truncate ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>{localDistPath}</span>
            </div>
            <button
              onClick={copyPath}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shrink-0 border ${
                isLight
                  ? 'bg-white hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700'
              }`}
            >
              {copiedPath ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPath ? 'Path Copied!' : 'Copy Path'}</span>
            </button>
          </div>
        </div>

        {/* 4 Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                  {idx + 1}
                </div>
                <h3 className="font-bold text-sm">{s.title}</h3>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* In-Page Shortcuts Banner */}
        <div
          className={`max-w-3xl mx-auto rounded-3xl p-6 text-center shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 border ${
            isLight
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-zinc-900/60 backdrop-blur-xl border border-white/10 text-white'
          }`}
        >
          <div className="text-left space-y-0.5">
            <h4 className="font-bold text-sm text-emerald-700 dark:text-emerald-400">Universal Form Shortcuts</h4>
            <p className={`text-xs ${isLight ? 'text-emerald-800' : 'text-zinc-400'}`}>
              Press these shortcuts on any open Google Form or web application to trigger ALLY:
            </p>
          </div>
          <div className="flex gap-4 items-center shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-xs text-zinc-300">Alt</kbd>
              <span className="text-zinc-500 text-xs">+</span>
              <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-xs text-emerald-400 font-bold">R</kbd>
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-xs text-zinc-300">Alt</kbd>
              <span className="text-zinc-500 text-xs">+</span>
              <kbd className="px-2 py-1 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-xs text-emerald-400 font-bold">V</kbd>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { Chrome, Download, CheckCircle, Terminal, HelpCircle, ArrowRight } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';

export const ExtensionInstallGuide: React.FC = () => {
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const steps = [
    {
      step: '1',
      title: isKannada ? 'ವಿಸ್ತರಣೆಯನ್ನು ಬಿಲ್ಡ್ ಮಾಡಿ' : 'Build Extension',
      command: 'npm --workspace=@relay/extension run build',
      desc: isKannada ? 'ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ ಈ ಆಜ್ಞೆಯನ್ನು ಚಲಾಯಿಸಿ.' : 'Compiles Manifest V3 bundle into apps/extension/dist'
    },
    {
      step: '2',
      title: isKannada ? 'Chrome Extensions ತೆರೆಯಿರಿ' : 'Open Chrome Extensions',
      command: 'chrome://extensions',
      desc: isKannada ? 'ಬ್ರೌಸರ್ ವಿಳಾಸ ಪಟ್ಟಿಯಲ್ಲಿ chrome://extensions ಎಂದು ಟೈಪ್ ಮಾಡಿ.' : 'Type chrome://extensions in your Chrome address bar'
    },
    {
      step: '3',
      title: isKannada ? 'Developer Mode ಆನ್ ಮಾಡಿ' : 'Enable Developer Mode',
      desc: isKannada ? 'ಮೇಲಿನ ಬಲ ಮೂಲೆಯಲ್ಲಿರುವ ಡೆವಲಪರ್ ಮೋಡ್ ಟಾಗಲ್ ಆನ್ ಮಾಡಿ.' : 'Toggle the switch in the top-right corner of the Extensions page'
    },
    {
      step: '4',
      title: isKannada ? 'Load unpacked ಆಯ್ಕೆಮಾಡಿ' : 'Click "Load unpacked"',
      desc: isKannada ? 'apps/extension/dist ಫೋಲ್ಡರ್ ಅನ್ನು ಆಯ್ಕೆಮಾಡಿ.' : 'Select the apps/extension/dist directory in this repository'
    }
  ];

  return (
    <section className="py-20 bg-slate-50 border-b border-slate-200" id="install">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold">
            <Chrome className="w-3.5 h-3.5 text-emerald-600" />
            <span>Chrome Manifest V3</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {isKannada ? 'Chrome ನಲ್ಲಿ ರಿಲೇ ವಿಸ್ತರಣೆ ಲೋಡ್ ಮಾಡುವುದು ಹೇಗೆ?' : 'How to Load the Relay Extension'}
          </h2>
          <p className="text-slate-600 text-base">
            {isKannada
              ? 'ಕೆಳಗಿನ 4 ಸರಳ ಹಂತಗಳೊಂದಿಗೆ ಯಾವುದೇ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ರಿಲೇ ವಿಸ್ತರಣೆಯನ್ನು ಬಳಸಿ.'
              : 'Load the extension unpacked to test on live Indian service portals and demo forms.'}
          </p>
        </div>

        {/* Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {steps.map((s, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white font-bold text-sm flex items-center justify-center mb-4">
                  {s.step}
                </div>
                <h3 className="font-bold text-base text-slate-900 mb-2">{s.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-3">{s.desc}</p>
              </div>
              {s.command && (
                <div className="bg-slate-900 text-emerald-400 p-2.5 rounded-lg text-[11px] font-mono select-all overflow-x-auto">
                  {s.command}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Keyboard shortcut reminder card */}
        <div className="max-w-2xl mx-auto bg-gradient-to-r from-emerald-800 to-teal-800 rounded-2xl p-6 text-white text-center shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <h4 className="font-bold text-base">Universal Activation Shortcut</h4>
            <p className="text-xs text-emerald-100 mt-0.5">Press on any open webpage to launch Relay instantly.</p>
          </div>
          <div className="flex gap-2">
            <kbd className="px-3.5 py-2 bg-white/20 backdrop-blur-md rounded-xl font-mono text-sm font-bold border border-white/30 shadow-inner">
              Alt + R
            </kbd>
            <kbd className="px-3.5 py-2 bg-white/20 backdrop-blur-md rounded-xl font-mono text-sm font-bold border border-white/30 shadow-inner">
              Alt + V
            </kbd>
          </div>
        </div>
      </div>
    </section>
  );
};

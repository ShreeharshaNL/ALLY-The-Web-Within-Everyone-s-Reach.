import React from 'react';
import { Bot } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

export const BrandLogo: React.FC<{ size?: number; className?: string; showTagline?: boolean }> = ({
  size = 38,
  className = '',
  showTagline = true
}) => {
  const { preferences } = useAccessibility();
  const isLight = preferences?.theme === 'light';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Clean Transparent Brand Logo Badge */}
      <div
        style={{ width: size, height: size }}
        className={`rounded-full overflow-hidden shadow-md shrink-0 flex items-center justify-center border p-1 backdrop-blur-md ${
          isLight
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : 'bg-emerald-500/10 border-emerald-500/40'
        }`}
      >
        <img
          src="/image.png"
          alt="ALLY Logo"
          className="w-full h-full object-contain filter drop-shadow-sm"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>

      <div>
        <span
          className={`text-lg font-black tracking-tight block leading-tight font-sans ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}
        >
          ALLY
        </span>
        {showTagline && (
          <span
            className={`text-[9px] font-bold uppercase tracking-widest block font-mono ${
              isLight ? 'text-emerald-700' : 'text-emerald-400'
            }`}
          >
            Within Reach
          </span>
        )}
      </div>
    </div>
  );
};

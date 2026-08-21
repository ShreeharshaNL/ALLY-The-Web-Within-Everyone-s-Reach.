import React from 'react';

export const BrandLogo: React.FC<{ size?: number; className?: string; showTagline?: boolean }> = ({
  size = 38,
  className = '',
  showTagline = true
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Precision Geometric Vector Mark */}
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 p-[1.5px] shadow-lg shadow-emerald-500/20 flex items-center justify-center shrink-0"
      >
        <div className="w-full h-full bg-[#050b14] rounded-[10px] flex items-center justify-center">
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="w-5 h-5"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Minimalist Architectural 'A' with Accessibility Bridge */}
            <path
              d="M16 5L6 26H10.5L12.8 20.8H19.2L21.5 26H26L16 5Z"
              fill="url(#ally-brand-gradient)"
            />
            <path
              d="M16 11.2L13.8 17H18.2L16 11.2Z"
              fill="#050b14"
            />
            {/* Dynamic Soundwave Crossbar Dot */}
            <circle cx="16" cy="17" r="1.6" fill="#34d399" />
            <defs>
              <linearGradient id="ally-brand-gradient" x1="6" y1="5" x2="26" y2="26" gradientUnits="userSpaceOnUse">
                <stop stopColor="#34d399" />
                <stop offset="0.5" stopColor="#10b981" />
                <stop offset="1" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <div>
        <span className="text-lg font-black tracking-tight text-white block leading-tight font-sans">ALLY</span>
        {showTagline && (
          <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest block font-mono">
            Within Reach
          </span>
        )}
      </div>
    </div>
  );
};

import React from 'react';

export const BrandLogo: React.FC<{ size?: number; className?: string; showTagline?: boolean }> = ({
  size = 40,
  className = '',
  showTagline = true
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        style={{ width: size, height: size }}
        className="rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 p-[2px] shadow-lg shadow-emerald-500/20 flex items-center justify-center shrink-0"
      >
        <div className="w-full h-full bg-[#0b1329] rounded-[14px] flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-6 h-6 text-emerald-400"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 3L4 19H7.5L9.5 15H14.5L16.5 19H20L12 3Z"
              fill="url(#ally-gradient)"
            />
            <path
              d="M10.2 13.2L12 9.5L13.8 13.2H10.2Z"
              fill="#0b1329"
            />
            <circle cx="12" cy="13.2" r="1.5" fill="#34d399" />
            <defs>
              <linearGradient id="ally-gradient" x1="4" y1="3" x2="20" y2="19" gradientUnits="userSpaceOnUse">
                <stop stopColor="#34d399" />
                <stop offset="1" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <div>
        <span className="text-xl font-black tracking-tight text-white block leading-tight">ALLY</span>
        {showTagline && (
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block font-mono">
            Within Reach
          </span>
        )}
      </div>
    </div>
  );
};

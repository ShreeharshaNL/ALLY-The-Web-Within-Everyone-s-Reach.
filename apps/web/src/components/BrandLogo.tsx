import React from 'react';

export const BrandLogo: React.FC<{ size?: number; className?: string; showTagline?: boolean }> = ({
  size = 38,
  className = '',
  showTagline = true
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Clean Transparent Brand Logo Badge */}
      <div
        style={{ width: size, height: size }}
        className="rounded-full overflow-hidden shadow-md bg-emerald-500/10 backdrop-blur-md shrink-0 flex items-center justify-center border border-emerald-500/40 p-1"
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

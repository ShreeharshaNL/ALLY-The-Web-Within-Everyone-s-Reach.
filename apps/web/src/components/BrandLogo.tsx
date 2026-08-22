import React from 'react';

export const BrandLogo: React.FC<{ size?: number; className?: string; showTagline?: boolean }> = ({
  size = 38,
  className = '',
  showTagline = true
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Precision Geometric Vector Mark */}
      <img
        src="/image.png"
        alt="ALLY Logo"
        style={{ width: size, height: size }}
        className="rounded-xl object-contain shadow-md bg-white p-0.5 shrink-0"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />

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

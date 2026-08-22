import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';

export const GlobalBackground: React.FC = () => {
  const { preferences } = useAccessibility();
  const isLight = preferences.theme === 'light';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center select-none transition-colors duration-300 ${
        isLight ? 'bg-slate-50' : 'bg-[#030712]'
      }`}
    >
      {/* 1. Subtle Base Grid Pattern */}
      <img
        src={isLight ? '/assets/light-grid.jpg' : '/assets/dark-mesh.jpg'}
        alt=""
        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ${
          isLight ? 'opacity-35' : 'opacity-20'
        }`}
      />

      {/* 2. Well-Proportioned Stationary ALLY Logo (Fits Screen Gracefully) */}
      <div className="relative w-[260px] sm:w-[340px] md:w-[380px] lg:w-[420px] max-w-[80vw] max-h-[45vh] aspect-square flex items-center justify-center">
        {/* Soft Ambient Glow Halo */}
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-2xl opacity-70" />

        {/* High-Resolution ALLY Brand Logo */}
        <img
          src="/image.png"
          alt=""
          className={`w-full h-full object-contain filter ${
            isLight
              ? 'opacity-25 drop-shadow-[0_0_40px_rgba(16,185,129,0.3)]'
              : 'opacity-30 drop-shadow-[0_0_60px_rgba(16,185,129,0.45)]'
          }`}
        />
      </div>

      {/* 3. Smooth Vignette Overlay */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isLight
            ? 'bg-gradient-to-b from-slate-50/40 via-transparent to-slate-50/50'
            : 'bg-gradient-to-b from-[#030712]/40 via-transparent to-[#030712]/60'
        }`}
      />
    </div>
  );
};

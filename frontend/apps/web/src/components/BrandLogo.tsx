import React from 'react';
import { Bot } from 'lucide-react';

export const BrandLogo: React.FC<{ size?: number; className?: string; showTagline?: boolean }> = ({
  size = 38,
  className = '',
  showTagline = true
}) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* ALLY AI Vector Emblem */}
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 p-0.5 shadow-md shrink-0 flex items-center justify-center"
      >
        <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
          <Bot className="w-3/5 h-3/5 text-emerald-400" />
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

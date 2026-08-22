import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { User, Sliders, Clock, ExternalLink, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { motion } from 'framer-motion';

export const DashboardLayout: React.FC = () => {
  const { user } = useAuth();
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const isLight = preferences.theme === 'light';

  const menuItems = [
    { name: isKannada ? 'ನಾಗರಿಕ ಪ್ರೊಫೈಲ್' : 'Citizen Profile', path: '/profile', icon: User },
    { name: isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತೆ' : 'Accessibility Settings', path: '/accessibility', icon: Sliders },
    { name: isKannada ? 'ಕಾರ್ಯ ಲಾಗ್‌ಗಳು' : 'Assisted Sessions', path: '/sessions', icon: Clock },
  ];

  return (
    <div
      className={`min-h-screen bg-transparent py-10 px-4 sm:px-6 lg:px-8 font-sans relative overflow-hidden transition-colors ${
        isLight ? 'text-slate-900' : 'text-white'
      }`}
    >
      {/* Glow mesh orbs */}
      <div
        className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow"
        style={{ animationDuration: '6s' }}
      />
      <div
        className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow"
        style={{ animationDuration: '8s' }}
      />

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <aside className="md:col-span-4 space-y-6">
          {/* User Account Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={`rounded-2xl p-6 border shadow-xl space-y-4 backdrop-blur-xl transition ${
              isLight
                ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/50'
                : 'bg-zinc-900/60 border-white/10 text-white shadow-xl'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <img
                src={
                  user?.avatar_url ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'User'}`
                }
                alt="User Avatar"
                className={`w-12 h-12 rounded-xl object-cover border ${
                  isLight ? 'bg-slate-100 border-slate-300' : 'bg-zinc-800 border-zinc-700'
                }`}
              />
              <div className="overflow-hidden">
                <h2
                  className={`font-bold text-sm truncate ${
                    isLight ? 'text-slate-900' : 'text-zinc-100'
                  }`}
                >
                  {user?.full_name || user?.email?.split('@')[0] || 'Citizen'}
                </h2>
                <p
                  className={`text-xs truncate ${
                    isLight ? 'text-slate-500' : 'text-zinc-400'
                  }`}
                >
                  {user?.email || 'Authenticated Account'}
                </p>
              </div>
            </div>

            <div
              className={`pt-2 border-t flex items-center justify-between text-xs font-mono ${
                isLight ? 'border-slate-200 text-slate-500' : 'border-zinc-800/80 text-zinc-400'
              }`}
            >
              <span>Authentication</span>
              <span
                className={`font-semibold px-2 py-0.5 rounded-full border ${
                  isLight
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                    : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                }`}
              >
                JWT / Secure Session
              </span>
            </div>
          </motion.div>

          {/* Navigation Menu */}
          <motion.nav
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className={`rounded-2xl p-3 border shadow-xl space-y-1 backdrop-blur-xl transition ${
              isLight
                ? 'bg-white/95 border-slate-200 shadow-slate-200/50'
                : 'bg-zinc-900/60 border-white/10 shadow-xl'
            }`}
          >
            {/* Return to Home direct action */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition border border-transparent mb-1 ${
                  isLight
                    ? 'text-slate-700 hover:text-emerald-700 hover:bg-slate-100'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <Home className="w-4 h-4 text-emerald-500" />
                <span>Return to Home</span>
              </Link>
            </motion.div>

            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div key={item.path} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }: { isActive: boolean }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition ${
                        isActive
                          ? 'bg-emerald-500 text-black shadow-md font-extrabold shadow-emerald-500/20'
                          : isLight
                          ? 'text-slate-700 hover:bg-slate-100 hover:text-emerald-700 border border-transparent'
                          : 'text-zinc-300 hover:bg-zinc-800/50 hover:text-white border border-transparent'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </NavLink>
                </motion.div>
              );
            })}
          </motion.nav>

          {/* Launch Demo Link */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className={`rounded-2xl p-6 border shadow-xl space-y-3 backdrop-blur-xl transition ${
              isLight
                ? 'bg-white/95 border-slate-200 shadow-slate-200/50'
                : 'bg-zinc-900/60 border-white/10 shadow-xl'
            }`}
          >
            <h3
              className={`text-xs font-bold uppercase tracking-wider ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              Live Simulation Portal
            </h3>
            <p
              className={`text-xs leading-relaxed font-normal ${
                isLight ? 'text-slate-600' : 'text-zinc-400'
              }`}
            >
              Test universal voice form filling, focus ring overlays, and Kannada speech synthesis on the live citizen application.
            </p>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/demo"
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black text-xs font-black flex items-center justify-center gap-2 transition shadow-md shadow-emerald-500/10"
              >
                <span>Launch Demo Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </motion.div>
        </aside>

        {/* Main Content Area */}
        <main className="md:col-span-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

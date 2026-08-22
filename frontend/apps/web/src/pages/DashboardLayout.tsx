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

  const menuItems = [
    { name: isKannada ? 'ನಾಗರಿಕ ಪ್ರೊಫೈಲ್' : 'Citizen Profile', path: '/profile', icon: User },
    { name: isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತೆ' : 'Accessibility Settings', path: '/accessibility', icon: Sliders },
    { name: isKannada ? 'ಕಾರ್ಯ ಲಾಗ್‌ಗಳು' : 'Assisted Sessions', path: '/sessions', icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 py-10 px-4 sm:px-6 lg:px-8 font-sans text-white relative overflow-hidden">
      {/* Glow mesh orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" style={{ animationDuration: '6s' }} />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" style={{ animationDuration: '8s' }} />
      
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <aside className="md:col-span-4 space-y-6">
          {/* User Account Card */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl space-y-4"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 p-0.5 shadow-md shrink-0 flex items-center justify-center">
                <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
                  <User className="w-6 h-6 text-emerald-400" />
                </div>
              </div>
              <div className="overflow-hidden">
                <h2 className="font-bold text-sm text-zinc-100 truncate">
                  {user?.full_name || user?.email?.split('@')[0] || 'Citizen'}
                </h2>
                <p className="text-xs text-zinc-400 truncate">{user?.email || 'Authenticated Account'}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400 font-mono">
              <span>Authentication</span>
              <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                JWT / Secure Session
              </span>
            </div>
          </motion.div>

          {/* Navigation Menu */}
          <motion.nav 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-3 border border-white/10 shadow-xl space-y-1"
          >
            {/* Return to Home direct action */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/"
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition border border-transparent hover:border-zinc-700/50 mb-1"
              >
                <Home className="w-4 h-4 text-emerald-400" />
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
                          : 'text-zinc-300 hover:bg-zinc-800/50 hover:text-white border border-transparent hover:border-zinc-700/50'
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
            className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl space-y-3"
          >
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Live Simulation Portal</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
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

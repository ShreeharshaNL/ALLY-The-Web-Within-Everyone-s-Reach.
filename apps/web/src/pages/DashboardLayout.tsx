import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { User, Sliders, Clock, ExternalLink, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';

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
    <div className="min-h-screen bg-[#030712] py-10 px-4 sm:px-6 lg:px-8 font-sans text-white">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <aside className="md:col-span-4 space-y-6">
          {/* User Account Card */}
          <div className="bg-[#0b1329] rounded-3xl p-6 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'User'}`}
                alt="Google Avatar"
                className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 object-cover"
              />
              <div className="overflow-hidden">
                <h2 className="font-bold text-sm text-white truncate">
                  {user?.full_name || user?.email?.split('@')[0] || 'Citizen'}
                </h2>
                <p className="text-xs text-slate-400 truncate">{user?.email || 'Authenticated Account'}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>Authentication</span>
              <span className="font-semibold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                Google OAuth 2.0
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="bg-[#0b1329] rounded-3xl p-3 border border-slate-800 shadow-xl space-y-1">
            {/* Return to Home direct action */}
            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-900 transition border border-transparent hover:border-slate-800 mb-1"
            >
              <Home className="w-4 h-4 text-emerald-400" />
              <span>Return to Home</span>
            </Link>

            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }: { isActive: boolean }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition ${
                      isActive
                        ? 'bg-emerald-500 text-black shadow-md font-extrabold'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Launch Demo Link */}
          <div className="bg-[#0b1329] rounded-3xl p-6 border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Live Simulation Portal</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Test universal voice form filling, focus ring overlays, and Kannada speech synthesis on the live citizen application.
            </p>
            <Link
              to="/demo"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black text-xs font-black flex items-center justify-center gap-2 transition shadow-md"
            >
              <span>Launch Demo Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="md:col-span-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

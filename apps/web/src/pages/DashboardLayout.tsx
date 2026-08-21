import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { User, Sliders, Clock, ExternalLink } from 'lucide-react';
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
    <div className="min-h-screen bg-slate-50/70 py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <aside className="md:col-span-4 space-y-6">
          {/* User Account Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={user?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'User'}`}
                alt="Google Avatar"
                className="w-12 h-12 rounded-2xl bg-emerald-50 border border-slate-200 object-cover"
              />
              <div className="overflow-hidden">
                <h2 className="font-bold text-sm text-slate-900 truncate">
                  {user?.full_name || user?.email?.split('@')[0] || 'Citizen'}
                </h2>
                <p className="text-xs text-slate-500 truncate">{user?.email || 'Signed in'}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Auth Method</span>
              <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Google Account</span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="bg-white rounded-3xl p-3 border border-slate-200 shadow-sm space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }: { isActive: boolean }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition ${
                      isActive
                        ? 'bg-emerald-700 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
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
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-900">Interactive Test Portal</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Test full voice automation, accessible focus rings, and Kannada guidance on the live citizen application.
            </p>
            <Link
              to="/demo"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm"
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

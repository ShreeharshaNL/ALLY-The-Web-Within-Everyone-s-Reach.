import React from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, User, Sliders, Shield, Clock, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';

export const DashboardLayout: React.FC = () => {
  const { user } = useAuth();
  const { preferences } = useAccessibility();
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const menuItems = [
    { name: isKannada ? 'ಮುಖಪುಟ' : 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: isKannada ? 'ನಾಗರಿಕ ಪ್ರೊಫೈಲ್' : 'Citizen Profile', path: '/profile', icon: User },
    { name: isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತೆ' : 'Accessibility Hub', path: '/accessibility', icon: Sliders },
    { name: isKannada ? 'ಗೌಪ್ಯತೆ ಕೇಂದ್ರ' : 'Privacy Center', path: '/privacy', icon: Shield },
    { name: isKannada ? 'ಕಾರ್ಯ ಲಾಗ್‌ಗಳು' : 'Session History', path: '/sessions', icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Navigation Sidebar */}
        <aside className="md:col-span-3 space-y-6">
          {/* User Profile Mini Card */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center gap-3.5">
            <img
              src={user?.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul'}
              alt="Avatar"
              className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200"
            />
            <div className="overflow-hidden">
              <h2 className="font-bold text-sm text-slate-900 truncate">{user?.full_name || 'Rahul Kumar'}</h2>
              <p className="text-[11px] text-slate-500 truncate">{user?.email || 'citizen@relay.demo'}</p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="bg-white rounded-2xl p-3 border border-slate-200 shadow-sm space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  className={({ isActive }: { isActive: boolean }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition ${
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

          {/* Quick Launch Demo Link */}
          <div className="bg-gradient-to-tr from-slate-900 to-slate-800 rounded-2xl p-5 text-white space-y-3">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Test Environment</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Open the Citizen Services Portal to test full voice automation and profile filling.
            </p>
            <Link
              to="/demo"
              className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow"
            >
              <span>Launch Demo Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="md:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

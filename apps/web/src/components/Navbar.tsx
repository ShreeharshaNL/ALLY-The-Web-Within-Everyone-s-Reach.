import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { Volume2, Eye, Globe, User, LogOut, LayoutDashboard, Shield, Sparkles, Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { preferences, toggleHighContrast, toggleLanguage, speak } = useAccessibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const navLinks = [
    { name: isKannada ? 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ' : 'How It Works', path: '/#how-it-works' },
    { name: isKannada ? 'ವೈಶಿಷ್ಟ್ಯಗಳು' : 'Features', path: '/#features' },
    { name: isKannada ? 'ನಾಗರಿಕ ಪೋರ್ಟಲ್ ಡೆಮೊ' : 'Citizen Portal Demo', path: '/demo' },
    { name: isKannada ? 'ಗೌಪ್ಯತೆ ಕೇಂದ್ರ' : 'Privacy Center', path: '/privacy' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-xl p-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-700 to-teal-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-500/20 group-hover:scale-105 transition">
              A
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 block leading-tight">ALLY</span>
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest hidden sm:block">
                The Web, Within Reach
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-lg px-2 py-1 ${
                  location.pathname === link.path ? 'text-emerald-700 font-semibold' : 'text-slate-600'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Action Bar & Accessibility Toggles */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              title="Toggle Language (English / Kannada)"
              aria-label="Switch between English and Kannada"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isKannada ? 'ಕನ್ನಡ' : 'English'}</span>
            </button>

            {/* High Contrast Mode Toggle */}
            <button
              onClick={toggleHighContrast}
              className={`p-2 rounded-xl border transition shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                preferences.highContrast
                  ? 'bg-amber-500 border-amber-600 text-black font-bold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
              title="Toggle High Contrast Mode"
              aria-label="Toggle High Contrast Mode"
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* User Auth Section */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-800 transition"
                >
                  <img
                    src={user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul'}
                    alt="User"
                    className="w-5 h-5 rounded-full"
                  />
                  <span className="hidden sm:inline font-semibold">{user.full_name?.split(' ')[0] || 'Citizen'}</span>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition shadow-md shadow-emerald-700/20 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {isKannada ? 'ಲಾಗಿನ್' : 'Sign In'}
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden text-slate-600 hover:text-slate-900"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {link.name}
            </Link>
          ))}
          {user && (
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-emerald-700 hover:bg-emerald-50"
            >
              Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

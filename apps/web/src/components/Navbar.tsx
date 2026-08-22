import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { Globe, Eye, LogOut, Menu, X, Sun, Moon } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { preferences, toggleHighContrast, toggleLanguage, toggleTheme } = useAccessibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isKannada = preferences.preferredSpeechLang === 'kn-IN';
  const isLight = preferences.theme === 'light';

  const navLinks = [
    { name: isKannada ? 'ವಿಸ್ತರಣೆ ಡೌನ್‌ಲೋಡ್' : 'Download Extension', path: '/#install' },
    { name: isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತಾ ಕೇಂದ್ರ' : 'Accessibility Settings', path: '/accessibility' },
    { name: isKannada ? 'ಗೌಪ್ಯತೆ ನಿಯಮಗಳು' : 'Privacy & Security', path: '/privacy' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-colors font-sans backdrop-blur-xl ${
        isLight
          ? 'bg-white/90 border-b border-slate-200 text-slate-900 shadow-sm'
          : 'bg-[#030712]/90 border-b border-slate-800/80 text-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          {/* Brand Logo */}
          <Link to="/" className="group focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-2xl p-1">
            <BrandLogo size={40} />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-lg px-3 py-1.5 ${
                  location.pathname === link.path
                    ? isLight
                      ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                      : 'text-emerald-400 bg-slate-900/80 border border-slate-800'
                    : isLight
                    ? 'text-slate-600 hover:text-emerald-700'
                    : 'text-slate-400 hover:text-emerald-400'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Action Bar & Accessibility Toggles */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle (Light / Dark Mode) */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-amber-300'
              }`}
              title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              aria-label="Toggle Theme Mode"
            >
              {isLight ? <Moon className="w-4 h-4 text-slate-700" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
              }`}
              title="Toggle Language (English / Kannada)"
              aria-label="Switch between English and Kannada"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-500" />
              <span>{isKannada ? 'ಕನ್ನಡ' : 'English'}</span>
            </button>

            {/* High Contrast Mode Toggle */}
            <button
              onClick={toggleHighContrast}
              className={`p-2 rounded-xl border transition shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                preferences.highContrast
                  ? 'bg-amber-400 border-amber-500 text-black font-bold'
                  : isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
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
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                    isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-800 hover:border-emerald-500'
                      : 'bg-slate-900 border-slate-800 text-white hover:border-emerald-500/40'
                  }`}
                >
                  <img
                    src={user.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=User'}
                    alt="User"
                    className="w-5 h-5 rounded-full bg-slate-800 object-cover"
                  />
                  <span className="hidden sm:inline">{user.full_name?.split(' ')[0] || 'Citizen'}</span>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition shadow-lg shadow-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {isKannada ? 'ಲಾಗಿನ್' : 'Sign In'}
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden text-slate-400 hover:text-white"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden border-t px-4 pt-2 pb-4 space-y-2 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#030712] border-slate-800'
          }`}
        >
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-xs font-bold ${
                isLight ? 'text-slate-700 hover:bg-slate-100' : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              {link.name}
            </Link>
          ))}
          {user && (
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-xs font-bold text-emerald-500 hover:bg-emerald-500/10"
            >
              Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

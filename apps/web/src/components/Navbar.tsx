import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { Globe, Eye, LogOut, Menu, X, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { preferences, toggleHighContrast, toggleLanguage } = useAccessibility();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  const navLinks = [
    { name: isKannada ? 'ನಾಗರಿಕ ಪೋರ್ಟಲ್ ಡೆಮೊ' : 'Live Demo Portal', path: '/demo' },
    { name: isKannada ? 'ಪ್ರವೇಶಸಾಧ್ಯತಾ ಕೇಂದ್ರ' : 'Accessibility Settings', path: '/accessibility' },
    { name: isKannada ? 'ಗೌಪ್ಯತೆ ನಿಯಮಗಳು' : 'Privacy & Security', path: '/privacy' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#030712]/90 backdrop-blur-xl border-b border-slate-800/80 transition-colors font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          {/* Brand Logo */}
          <Link to="/" className="group focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-2xl p-1">
            <BrandLogo size={42} />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-xs font-bold transition hover:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-lg px-3 py-1.5 ${
                  location.pathname === link.path ? 'text-emerald-400 bg-slate-900/80 border border-slate-800' : 'text-slate-400'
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900/90 hover:bg-slate-800 text-xs font-bold text-slate-300 transition shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              title="Toggle Language (English / Kannada)"
              aria-label="Switch between English and Kannada"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isKannada ? 'ಕನ್ನಡ' : 'English'}</span>
            </button>

            {/* High Contrast Mode Toggle */}
            <button
              onClick={toggleHighContrast}
              className={`p-2 rounded-xl border transition shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                preferences.highContrast
                  ? 'bg-amber-400 border-amber-500 text-black font-bold'
                  : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:bg-slate-800'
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
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-white transition hover:border-emerald-500/40"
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
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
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
        <div className="md:hidden border-t border-slate-800 bg-[#030712] px-4 pt-2 pb-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-xs font-bold text-slate-300 hover:bg-slate-900"
            >
              {link.name}
            </Link>
          ))}
          {user && (
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-xs font-bold text-emerald-400 hover:bg-emerald-950/40"
            >
              Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { api } from '../../services/api';
import { User, Shield, Mic, CheckCircle2, Chrome, ArrowRight, Clock, FileText, Globe } from 'lucide-react';
import { TaskSessionLog } from '@relay/shared-types';
import { motion } from 'framer-motion';

export const DashboardOverview: React.FC = () => {
  const { user, profile } = useAuth();
  const { preferences, toggleLanguage, speak } = useAccessibility();
  const [sessions, setSessions] = useState<TaskSessionLog[]>([]);
  const isKannada = preferences.preferredSpeechLang === 'kn-IN';

  useEffect(() => {
    api.tasks.list().then(setSessions).catch(() => {});
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Welcome Banner */}
      <motion.div 
        variants={itemVariants}
        className="bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden border border-emerald-500/20"
      >
        {/* Glow ambient accent */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent_45%)]" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Relay Assistant Ready</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-100 to-zinc-300 bg-clip-text text-transparent">
              {isKannada ? `ನಮಸ್ಕಾರ, ${user?.full_name || 'ಬಳಕೆದಾರರೇ'}!` : `Welcome back, ${user?.full_name || 'User'}!`}
            </h1>
            <p className="text-zinc-300 text-sm max-w-xl">
              {isKannada
                ? 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಪ್ರವೇಶಸಾಧ್ಯತಾ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಇಲ್ಲಿ ನಿರ್ವಹಿಸಿ. ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಸಂಪೂರ್ಣ ರಕ್ಷಣೆಯೊಂದಿಗೆ ಉಳಿಸಲಾಗಿದೆ.'
                : 'Your accessibility profile is ready. Saved fields can be automatically filled on supported portals with your explicit confirmation.'}
            </p>
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex gap-3">
            <Link
              to="/demo"
              className="px-5 py-3 rounded-xl bg-emerald-500 text-black font-bold text-xs shadow-lg shadow-emerald-500/15 hover:bg-emerald-400 transition flex items-center gap-2"
            >
              <span>{isKannada ? 'ಡೆಮೊ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ' : 'Launch Citizen Demo'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Quick Stats & Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Active Language */}
        <motion.div 
          whileHover={{ scale: 1.02, borderColor: 'rgba(255,255,255,0.15)' }} 
          whileTap={{ scale: 0.98 }}
          className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl flex items-center justify-between transition-colors duration-300"
        >
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
              Active Language
            </span>
            <strong className="text-base font-bold text-zinc-100">
              {isKannada ? 'ಕನ್ನಡ (Kannada)' : 'English (India)'}
            </strong>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleLanguage}
            className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center transition"
            title="Switch Language"
          >
            <Globe className="w-5 h-5" />
          </motion.button>
        </motion.div>

        {/* Card 2: Voice Rate */}
        <motion.div 
          whileHover={{ scale: 1.02, borderColor: 'rgba(255,255,255,0.15)' }} 
          whileTap={{ scale: 0.98 }}
          className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl flex items-center justify-between transition-colors duration-300"
        >
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
              Speech Speed
            </span>
            <strong className="text-base font-bold text-zinc-100">{preferences.voiceSpeed}x</strong>
          </div>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Link
              to="/accessibility"
              className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center transition"
            >
              <Mic className="w-5 h-5" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Card 3: Profile Status */}
        <motion.div 
          whileHover={{ scale: 1.02, borderColor: 'rgba(255,255,255,0.15)' }} 
          whileTap={{ scale: 0.98 }}
          className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl flex items-center justify-between transition-colors duration-300"
        >
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
              Saved Profile
            </span>
            <strong className="text-base font-bold text-emerald-400">
              {profile?.fullName ? '8 Fields Ready' : 'Needs Setup'}
            </strong>
          </div>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Link
              to="/profile"
              className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center transition"
            >
              <User className="w-5 h-5" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Card 4: Privacy & Anti-Bypass */}
        <motion.div 
          whileHover={{ scale: 1.02, borderColor: 'rgba(255,255,255,0.15)' }} 
          whileTap={{ scale: 0.98 }}
          className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl flex items-center justify-between transition-colors duration-300"
        >
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
              Privacy Guard
            </span>
            <strong className="text-base font-bold text-zinc-100">Active & Masked</strong>
          </div>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Link
              to="/privacy"
              className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center transition"
            >
              <Shield className="w-5 h-5" />
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Extension Installation Status & Shortcut Banner */}
      <motion.div 
        variants={itemVariants}
        className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <Chrome className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-zinc-100">Chrome Extension Companion</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Load <span className="font-mono text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/50">apps/extension/dist</span> into Chrome to enable in-page speech on any government portal.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-[11px] text-zinc-300">Alt</kbd>
            <span className="text-zinc-500 text-[10px]">+</span>
            <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700/50 rounded font-mono text-[11px] text-emerald-400 font-bold">R</kbd>
          </span>
          <span className="text-xs text-zinc-400">to activate in-page</span>
        </div>
      </motion.div>

      {/* Recent Assisted Sessions */}
      <motion.div 
        variants={itemVariants}
        className="bg-zinc-900/60 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-base text-zinc-100">Recent Assisted Sessions</h3>
          </div>
          <Link to="/sessions" className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
            View All Logs →
          </Link>
        </div>

        {sessions.length > 0 ? (
          <div className="space-y-3">
            {sessions.slice(0, 4).map((s: any) => (
              <div
                key={s.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-800/80 text-xs"
              >
                <div>
                  <strong className="font-bold text-zinc-100">{s.goal}</strong>
                  <div className="text-zinc-400 text-[10px] font-mono mt-0.5">{s.url}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium">
                    {s.status}
                  </span>
                  <span className="text-zinc-500 text-[10px]">
                    {new Date(s.created_at || s.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-zinc-500 text-xs">
            No previous sessions recorded. Open the <Link to="/demo" className="text-emerald-400 font-bold underline hover:text-emerald-300 transition-colors">Citizen Demo Portal</Link> to start your first assisted task.
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

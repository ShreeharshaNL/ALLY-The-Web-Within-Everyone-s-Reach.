import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { api } from '../../services/api';
import { Check, Shield, Save, User, Home, ArrowLeft } from 'lucide-react';
import { UserProfile } from '@relay/shared-types';
import { motion } from 'framer-motion';

export const ProfileManager: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { preferences } = useAccessibility();
  const isLight = preferences?.theme === 'light';

  const [formData, setFormData] = useState<{
    fullName: string;
    dob: string;
    gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
    phoneNumber: string;
    email: string;
    address: string;
    state: string;
    district: string;
    pinCode: string;
    preferredLanguage: 'en-IN' | 'kn-IN' | 'hi-IN';
  }>({
    fullName: '',
    dob: '',
    gender: 'male',
    phoneNumber: '',
    email: '',
    address: '',
    state: 'Karnataka',
    district: '',
    pinCode: '',
    preferredLanguage: 'en-IN'
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || user?.full_name || '',
        dob: profile.dob || '',
        gender: profile.gender || 'male',
        phoneNumber: profile.phoneNumber || '',
        email: profile.email || user?.email || '',
        address: profile.address || '',
        state: profile.state || 'Karnataka',
        district: profile.district || '',
        pinCode: profile.pinCode || '',
        preferredLanguage: profile.preferredLanguage || 'en-IN'
      });
    }
  }, [profile, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value as any });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.profile.update(formData as Partial<UserProfile>);
      await refreshProfile();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={`rounded-2xl shadow-xl p-6 sm:p-8 space-y-6 font-sans backdrop-blur-xl border transition ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/50'
          : 'bg-zinc-900/60 border-white/10 text-white shadow-xl'
      }`}
    >
      {/* Navigation Breadcrumb & Back to Home Button */}
      <div
        className={`flex items-center justify-between border-b pb-5 ${
          isLight ? 'border-slate-200' : 'border-zinc-800/80'
        }`}
      >
        <div>
          <div
            className={`flex items-center gap-2 text-xs mb-1 ${
              isLight ? 'text-slate-500' : 'text-zinc-400'
            }`}
          >
            <Link to="/" className="hover:text-emerald-500 flex items-center gap-1 transition">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-emerald-500 font-semibold">Citizen Profile</span>
          </div>
          <h2
            className={`text-2xl font-black tracking-tight ${
              isLight ? 'text-slate-900' : 'text-zinc-100'
            }`}
          >
            Citizen Profile Management
          </h2>
        </div>

        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Link
            to="/"
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 shadow-sm ${
              isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-700/80 text-zinc-200 hover:border-emerald-500/50'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-emerald-500" />
            <span>Back to Home</span>
          </Link>
        </motion.div>
      </div>

      {savedSuccess && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            isLight
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}
        >
          <Check className="w-4 h-4 text-emerald-500" />
          <span>Profile saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5 text-xs font-sans">
        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              Full Legal Name
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g. Rahul Kumar"
              className={`w-full px-4 py-2.5 rounded-xl border outline-none font-medium transition focus:ring-1 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-zinc-950/40 border-zinc-800 text-zinc-100'
              }`}
            />
          </div>

          <div>
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              Date of Birth
            </label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-xl border outline-none font-medium transition focus:ring-1 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-zinc-950/40 border-zinc-800 text-zinc-100'
              }`}
            />
          </div>

          <div>
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-xl border outline-none font-medium transition focus:ring-1 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900'
                  : 'bg-zinc-950/40 border-zinc-800 text-zinc-100'
              }`}
            >
              <option value="male">Male (ಪುರುಷ)</option>
              <option value="female">Female (ಮಹಿಳೆ)</option>
              <option value="other">Other (ಇತರೆ)</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              Mobile Number (10 Digits)
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              className={`w-full px-4 py-2.5 rounded-xl border outline-none font-medium transition focus:ring-1 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-zinc-950/40 border-zinc-800 text-zinc-100'
              }`}
            />
          </div>

          <div>
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              Email Address
            </label>
            <input
              type="email"
              name="email"
              disabled
              value={formData.email}
              className={`w-full px-4 py-2.5 rounded-xl border font-medium cursor-not-allowed ${
                isLight
                  ? 'bg-slate-100 border-slate-200 text-slate-500'
                  : 'bg-zinc-950 border-zinc-850 text-zinc-500'
              }`}
            />
          </div>

          <div>
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              District
            </label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              placeholder="e.g. Mysuru"
              className={`w-full px-4 py-2.5 rounded-xl border outline-none font-medium transition focus:ring-1 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-zinc-950/40 border-zinc-800 text-zinc-100'
              }`}
            />
          </div>

          <div>
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              PIN Code
            </label>
            <input
              type="text"
              name="pinCode"
              value={formData.pinCode}
              onChange={handleChange}
              placeholder="e.g. 570023"
              className={`w-full px-4 py-2.5 rounded-xl border outline-none font-medium transition focus:ring-1 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-zinc-950/40 border-zinc-800 text-zinc-100'
              }`}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              className={`block font-bold mb-1 ${
                isLight ? 'text-slate-700' : 'text-zinc-300'
              }`}
            >
              Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Street name, locality, door number"
              className={`w-full px-4 py-2.5 rounded-xl border outline-none font-medium transition focus:ring-1 focus:ring-emerald-500 ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                  : 'bg-zinc-950/40 border-zinc-800 text-zinc-100'
              }`}
            />
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className={`pt-4 border-t flex justify-end ${
            isLight ? 'border-slate-200' : 'border-zinc-800/80'
          }`}
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60 text-black font-black text-xs shadow-lg shadow-emerald-500/10 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </motion.button>
        </motion.div>
      </form>
    </motion.div>
  );
};

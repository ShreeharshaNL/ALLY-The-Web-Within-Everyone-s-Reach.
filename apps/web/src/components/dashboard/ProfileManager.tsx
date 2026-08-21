import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Check, Shield, Save, User, Home, ArrowLeft } from 'lucide-react';
import { UserProfile } from '@relay/shared-types';

export const ProfileManager: React.FC = () => {
  const { user, profile, refreshProfile } = useAuth();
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

  return (
    <div className="bg-[#0b1329] rounded-3xl shadow-xl border border-slate-800 p-6 sm:p-8 space-y-6 text-white font-sans">
      {/* Navigation Breadcrumb & Back to Home Button */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Link to="/" className="hover:text-emerald-400 flex items-center gap-1 transition">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-emerald-400 font-semibold">Citizen Profile</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Citizen Profile Management</h2>
        </div>

        <Link
          to="/"
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold transition flex items-center gap-2 shadow-sm hover:border-emerald-500/50"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span>Back to Home</span>
        </Link>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-950 border border-emerald-500 text-emerald-300 p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Profile saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5 text-xs font-sans">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-300 mb-1">Full Legal Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g. Rahul Kumar"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white focus:ring-2 focus:ring-emerald-400 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white focus:ring-2 focus:ring-emerald-400 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white focus:ring-2 focus:ring-emerald-400 font-medium"
            >
              <option value="male">Male (ಪುರುಷ)</option>
              <option value="female">Female (ಮಹಿಳೆ)</option>
              <option value="other">Other (ಇತರೆ)</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Mobile Number (10 Digits)</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="10-digit mobile number"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white focus:ring-2 focus:ring-emerald-400 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              disabled
              value={formData.email}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-500 font-medium cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">District</label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              placeholder="e.g. Mysuru"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white focus:ring-2 focus:ring-emerald-400 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1">PIN Code</label>
            <input
              type="text"
              name="pinCode"
              value={formData.pinCode}
              onChange={handleChange}
              placeholder="e.g. 570023"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white focus:ring-2 focus:ring-emerald-400 font-medium"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-300 mb-1">Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Street name, locality, door number"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white focus:ring-2 focus:ring-emerald-400 font-medium"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-60 text-black font-black text-xs shadow-lg transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { User, Shield, Check, Eye, EyeOff, Trash2, Save } from 'lucide-react';
import { maskSensitiveData } from '@relay/shared-utils';
import { UserProfile } from '@relay/shared-types';

export const ProfileManager: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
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

  const [maskPii, setMaskPii] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        dob: profile.dob || '',
        gender: profile.gender || 'male',
        phoneNumber: profile.phoneNumber || '',
        email: profile.email || '',
        address: profile.address || '',
        state: profile.state || 'Karnataka',
        district: profile.district || '',
        pinCode: profile.pinCode || '',
        preferredLanguage: profile.preferredLanguage || 'en-IN'
      });
    }
  }, [profile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value as any });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.profile.update(formData as Partial<UserProfile>);
    await refreshProfile();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleClear = async () => {
    if (confirm('Are you sure you want to clear your saved profile details?')) {
      await api.profile.clear();
      await refreshProfile();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Saved Citizen Profile</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Information saved here is used for pre-filling official application fields with your explicit confirmation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMaskPii(!maskPii)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            {maskPii ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{maskPii ? 'Reveal PII' : 'Mask Sensitive Values'}</span>
          </button>
        </div>
      </div>

      {/* Privacy Notice Banner */}
      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-900 leading-relaxed">
        <Shield className="w-5 h-5 text-emerald-700 shrink-0" />
        <div>
          <strong>Privacy By Design:</strong> Relay never transmits this personal profile to AI models. The AI only classifies what semantic field is needed on a webpage (e.g. <code>applicant_name</code>), and the extension locally injects your saved value only after you confirm.
        </div>
      </div>

      {savedSuccess && (
        <div className="bg-emerald-100 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> Profile saved successfully!
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-800 mb-1">Full Legal Name</label>
            <input
              type="text"
              name="fullName"
              value={maskPii ? maskSensitiveData(formData.fullName) : formData.fullName}
              onChange={handleChange}
              placeholder="e.g. Rahul Kumar"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* DOB */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">Date of Birth</label>
            <input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* Gender */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white font-medium"
            >
              <option value="male">Male (ಪುರುಷ)</option>
              <option value="female">Female (ಮಹಿಳೆ)</option>
              <option value="other">Other (ಇತರೆ)</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">Mobile Contact Number</label>
            <input
              type="tel"
              name="phoneNumber"
              value={maskPii ? maskSensitiveData(formData.phoneNumber) : formData.phoneNumber}
              onChange={handleChange}
              placeholder="10-digit number"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              value={maskPii ? maskSensitiveData(formData.email) : formData.email}
              onChange={handleChange}
              placeholder="citizen@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* State */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* District */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">District</label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              placeholder="e.g. Mysuru"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* PIN Code */}
          <div>
            <label className="block font-bold text-slate-800 mb-1">PIN Code</label>
            <input
              type="text"
              name="pinCode"
              value={formData.pinCode}
              onChange={handleChange}
              placeholder="e.g. 570023"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* Address */}
          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-800 mb-1">Permanent Residential Address</label>
            <textarea
              name="address"
              rows={2}
              value={formData.address}
              onChange={handleChange}
              placeholder="Door No, Street Name, Town/Village"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex justify-between items-center pt-4 border-t">
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold"
          >
            <Trash2 className="w-4 h-4" /> Clear Profile Details
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};

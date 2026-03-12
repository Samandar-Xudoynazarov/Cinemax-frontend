'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { usersAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { User, Lock, Save, Loader2, Shield, Calendar, Film } from 'lucide-react';

export default function ProfilePage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<'profile' | 'password'>('profile');
  const [profile, setProfile] = useState({ name: '', avatar: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
    if (user) setProfile({ name: user.name, avatar: user.avatar || '' });
  }, [user, authLoading, router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await usersAPI.updateProfile(profile);
      updateUser(data.data.user);
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) {
      toast.error('Passwords do not match'); return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters'); return;
    }
    setLoading(true);
    try {
      await usersAPI.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header card */}
          <div className="bg-[#141414] border border-white/5 rounded-3xl p-8 mb-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-brand-500 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-brand-500/30">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                {user.role === 'admin' && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand-500 rounded-lg flex items-center justify-center">
                    <Shield className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">{user.name}</h1>
                <p className="text-gray-500">{user.email}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-lg ${
                    user.role === 'admin' ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'bg-white/5 text-gray-400 border border-white/10'
                  }`}>
                    {user.role === 'admin' ? '🛡️ Admin' : '👤 User'}
                  </span>
                  <span className="flex items-center gap-1 text-gray-500 text-xs">
                    <Calendar className="w-3 h-3" />
                    Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {[
              { key: 'profile', label: 'Edit Profile', icon: User },
              { key: 'password', label: 'Change Password', icon: Lock },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key as any)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  tab === key
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                    : 'bg-[#141414] border border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="bg-[#141414] border border-white/5 rounded-3xl p-8">
            {tab === 'profile' ? (
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <h2 className="text-xl font-bold text-white mb-6">Profile Information</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                    className="w-full px-4 py-3.5 bg-[#1c1c1c] border border-white/10 rounded-xl text-white focus:outline-none focus:border-brand-500/60 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-3.5 bg-white/5 border border-white/5 rounded-xl text-gray-500 cursor-not-allowed"
                  />
                  <p className="text-gray-600 text-xs mt-1.5">Email cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Avatar URL (optional)</label>
                  <input
                    type="url"
                    value={profile.avatar}
                    onChange={e => setProfile(p => ({ ...p, avatar: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-4 py-3.5 bg-[#1c1c1c] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-brand-500/60 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-medium rounded-xl transition-all shadow-lg shadow-brand-500/20"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </form>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-5">
                <h2 className="text-xl font-bold text-white mb-6">Change Password</h2>
                {[
                  { key: 'currentPassword', label: 'Current Password' },
                  { key: 'newPassword', label: 'New Password' },
                  { key: 'confirm', label: 'Confirm New Password' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
                    <input
                      type="password"
                      value={passwords[key as keyof typeof passwords]}
                      onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))}
                      placeholder="••••••••"
                      className="w-full px-4 py-3.5 bg-[#1c1c1c] border border-white/10 rounded-xl text-white focus:outline-none focus:border-brand-500/60 transition-all"
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-medium rounded-xl transition-all shadow-lg shadow-brand-500/20"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                  Update Password
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

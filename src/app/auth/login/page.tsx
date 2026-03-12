'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Film, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.password) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🎬');
      router.push('/');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Login failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'user' | 'admin') => {
    setLoading(true);
    const credentials = role === 'admin'
      ? { email: 'admin@cinemax.com', password: 'admin123' }
      : { email: 'user@cinemax.com', password: 'user1234' };
    try {
      await login(credentials.email, credentials.password);
      toast.success(`Logged in as ${role}! 🎬`);
      router.push('/');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Left: Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-10 group w-fit">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold">
              <span className="text-white">Cine</span>
              <span className="text-brand-500">Max</span>
            </span>
          </Link>

          <h1 className="text-3xl font-black text-white mb-2">Welcome back</h1>
          <p className="text-gray-500 mb-8">Sign in to continue watching</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Email address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                  className={`w-full pl-11 pr-4 py-3.5 bg-[#1c1c1c] border rounded-xl text-white placeholder-gray-600 focus:outline-none transition-all ${
                    errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-brand-500/60 focus:bg-[#222]'
                  }`}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-400">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className={`w-full pl-11 pr-12 py-3.5 bg-[#1c1c1c] border rounded-xl text-white placeholder-gray-600 focus:outline-none transition-all ${
                    errors.password ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-brand-500/60 focus:bg-[#222]'
                  }`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1.5">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-xl shadow-brand-500/20 hover:shadow-brand-500/40 hover:scale-[1.02]"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <> Sign In <ArrowRight className="w-4 h-4" /> </>
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6">
            <div className="relative flex items-center gap-4 mb-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-gray-600 text-xs">Demo accounts</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleDemoLogin('user')}
                disabled={loading}
                className="py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-gray-300 text-sm rounded-xl transition-all disabled:opacity-50"
              >
                👤 User Demo
              </button>
              <button
                onClick={() => handleDemoLogin('admin')}
                disabled={loading}
                className="py-3 px-4 bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/20 hover:border-brand-500/40 text-brand-400 text-sm rounded-xl transition-all disabled:opacity-50"
              >
                🛡️ Admin Demo
              </button>
            </div>
          </div>

          <p className="text-center text-gray-500 mt-8 text-sm">
            Don't have an account?{' '}
            <Link href="/auth/register" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>

      {/* Right: Visual */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#0a0a0a] z-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/20 via-[#0a0a0a] to-[#0a0a0a]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 p-12">
          <div className="text-center">
            <div className="text-8xl mb-6">🎬</div>
            <h2 className="text-4xl font-black text-white mb-4 leading-tight">
              Thousands of<br />
              <span className="text-gradient">Movies & Shows</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-sm mx-auto">
              Watch anywhere, anytime. Sign in to access your personalized movie experience.
            </p>
            <div className="flex items-center justify-center gap-8 mt-8">
              {['HD & 4K', 'No Ads', 'Favorites'].map(feat => (
                <div key={feat} className="text-center">
                  <div className="w-12 h-12 bg-brand-500/20 border border-brand-500/30 rounded-2xl flex items-center justify-center mx-auto mb-2">
                    <span className="text-brand-400 text-xl">✓</span>
                  </div>
                  <p className="text-gray-400 text-sm">{feat}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

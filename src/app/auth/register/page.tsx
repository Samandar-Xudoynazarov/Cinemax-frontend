'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Film, Mail, Lock, User, ArrowRight, Loader2, Check } from 'lucide-react';
import { clsx } from 'clsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const passwordStrength = (p: string) => {
    if (p.length === 0) return 0;
    let strength = 0;
    if (p.length >= 8) strength++;
    if (/[A-Z]/.test(p)) strength++;
    if (/[0-9]/.test(p)) strength++;
    if (/[^A-Za-z0-9]/.test(p)) strength++;
    return strength;
  };

  const strength = passwordStrength(form.password);
  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Invalid email';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await register(form.name.trim(), form.email, form.password);
      toast.success('Account created! Welcome to CineMax 🎬');
      router.push('/');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ name, label, type = 'text', icon: Icon, placeholder, showToggle, onToggle }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
      <div className="relative">
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type={type}
          value={form[name as keyof typeof form]}
          onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
          placeholder={placeholder}
          className={clsx(
            'w-full pl-11 py-3.5 bg-[#1c1c1c] border rounded-xl text-white placeholder-gray-600 focus:outline-none transition-all',
            showToggle ? 'pr-12' : 'pr-4',
            errors[name] ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-brand-500/60 focus:bg-[#222]'
          )}
        />
        {showToggle && (
          <button type="button" onClick={onToggle}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
            {type === 'password' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
        )}
      </div>
      {errors[name] && <p className="text-red-400 text-xs mt-1.5">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Left visual */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0a0a] z-10" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-brand-500/5 to-[#0a0a0a]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 p-12">
          <div className="text-center">
            <div className="text-8xl mb-6">🍿</div>
            <h2 className="text-4xl font-black text-white mb-4 leading-tight">
              Join <span className="text-gradient">CineMax</span><br />Today
            </h2>
            <p className="text-gray-400 text-lg mb-8 max-w-sm mx-auto">
              Create your free account and start discovering amazing movies.
            </p>
            <div className="space-y-3 text-left max-w-xs mx-auto">
              {[
                'Access thousands of movies in HD & 4K',
                'Save your favorite movies',
                'Get personalized recommendations',
                'Watch on any device',
              ].map(feat => (
                <div key={feat} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-gray-300 text-sm">{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 mb-10 w-fit">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold">
              <span className="text-white">Cine</span>
              <span className="text-brand-500">Max</span>
            </span>
          </Link>

          <h1 className="text-3xl font-black text-white mb-2">Create account</h1>
          <p className="text-gray-500 mb-8">Join millions of movie lovers</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <InputField name="name" label="Full name" icon={User} placeholder="John Doe" />
            <InputField name="email" label="Email address" type="email" icon={Mail} placeholder="you@example.com" />
            <InputField
              name="password" label="Password" type={showPassword ? 'text' : 'password'}
              icon={Lock} placeholder="••••••••"
              showToggle onToggle={() => setShowPassword(!showPassword)}
            />

            {/* Password strength */}
            {form.password && (
              <div className="space-y-2">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className={clsx(
                      'flex-1 h-1 rounded-full transition-all',
                      i <= strength ? strengthColors[strength] : 'bg-white/10'
                    )} />
                  ))}
                </div>
                <p className={clsx('text-xs', strength <= 1 ? 'text-red-400' : strength === 2 ? 'text-orange-400' : strength === 3 ? 'text-yellow-400' : 'text-green-400')}>
                  {strengthLabels[strength]} password
                </p>
              </div>
            )}

            <InputField
              name="confirm" label="Confirm password" type="password"
              icon={Lock} placeholder="••••••••"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-xl shadow-brand-500/20 hover:shadow-brand-500/40 hover:scale-[1.02]"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <> Create Account <ArrowRight className="w-4 h-4" /> </>
              )}
            </button>
          </form>

          <p className="text-center text-gray-500 mt-8 text-sm">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

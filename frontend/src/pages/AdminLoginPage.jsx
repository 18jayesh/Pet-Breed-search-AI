import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminLogin, fetchAdminSession } from '../services/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchAdminSession()
      .then((res) => {
        if (active && res?.authenticated && res?.admin?.role === 'admin') {
          navigate('/admin', { replace: true });
        }
      })
      .catch(() => {
        // Not logged in
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    try {
      const res = await adminLogin(email.trim(), password);
      if (res?.admin?.role === 'admin') {
        toast.success('Welcome back, Admin!');
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      const msg = err.message || 'Invalid credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-themeDark-950 text-white flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link
            to="/"
            className="inline-flex items-center bg-white rounded-2xl px-4 py-2 shadow-lg"
          >
            <img src="/logo.png" alt="What Is My Pet Breed" className="h-12 w-auto object-contain" />
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-400/30 text-[11px] font-bold uppercase tracking-wider text-brand-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Single-Role Admin Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Admin Sign In</h1>
          <p className="text-xs text-purple-200/70">
            Protected CMS access for SEO, Global Schema, Blogs, FAQs, and CTA Banners.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-themeDark-900/90 border border-purple-800/40 p-6 sm:p-8 shadow-2xl space-y-5"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-2">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@whatismypetbreed.com"
              className="w-full px-4 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-sm text-white placeholder-purple-300/30"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-4 pr-11 py-3 rounded-xl bg-themeDark-950 border border-purple-800/60 focus:border-brand-500 focus:outline-none text-sm text-white placeholder-purple-300/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-300/60 hover:text-white p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-sm font-bold shadow-lg flex items-center justify-center gap-2 transition"
          >
            <Lock className="w-4 h-4" />
            <span>{submitting ? 'Verifying...' : 'Sign In as Admin'}</span>
          </button>

          <div className="pt-2 border-t border-purple-900/40 flex items-center justify-between text-[11px] text-purple-300/60">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
            </Link>
            <span>Rate-limited &amp; HttpOnly JWT</span>
          </div>
        </form>
      </div>
    </div>
  );
}

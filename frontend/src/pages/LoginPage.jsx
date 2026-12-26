import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Compass, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await login(email.trim(), password);
      toast.success(data.message || 'Welcome back!');
      navigate(data.user?.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    setError('');
    if (role === 'admin') {
      setEmail('admin@travelsync.com');
      setPassword('Password123!');
    } else {
      setEmail('demo@travelsync.com');
      setPassword('Password123!');
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Form */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md animate-fade-up">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-navy-900 text-white flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl text-navy-900">
              Travel<span className="text-teal-600">Sync</span>
            </span>
          </Link>

          <h1 className="font-display font-extrabold text-3xl text-navy-900 mb-2">
            Welcome back
          </h1>
          <p className="text-sm text-slate-500 mb-8">
            Sign in to access your itineraries, saved places, and travel budgets.
          </p>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-200 pl-4 pr-11 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Demo shortcuts */}
          <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('user')}
                className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-navy-900 hover:border-teal-400 hover:text-teal-700 transition-colors"
              >
                Traveller Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-navy-900 hover:border-teal-400 hover:text-teal-700 transition-colors"
              >
                Admin Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to TravelSync?{' '}
            <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Right Visual */}
      <div className="hidden lg:block relative bg-navy-950 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1400&q=85"
          alt="Santorini coastal view"
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-300 mb-3">
            Plan Smarter. Travel Better.
          </p>
          <h2 className="font-display font-bold text-3xl leading-snug mb-3">
            Every destination, day plan, and expense in effortless harmony.
          </h2>
          <p className="text-sm text-slate-200/90 leading-relaxed">
            Pick up right where you left off with synced itineraries across all your upcoming
            trips.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

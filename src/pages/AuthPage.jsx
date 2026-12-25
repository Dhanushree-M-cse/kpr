import React, { useState } from 'react';
import { useApp } from '../context/useApp';
import {
  Eye,
  EyeOff,
  Clock,
  CheckCircle2,
  ChefHat,
  User,
  ArrowRight,
  ArrowLeft,
  AlertCircle
} from 'lucide-react';

export default function AuthPage({ initialMode = 'login', onBack = null }) {
  const { login, register } = useApp();

  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [campusId, setCampusId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter them.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'login'
          ? await login({ email, password })
          : await register({ name, email, password, role, campusId });

      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F4] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Left Calm Welcome Panel */}
        <div className="hidden lg:flex flex-col justify-between p-10 bg-[#163A2E] text-white">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center font-extrabold text-lg tracking-tight text-white">
                QB
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">QueueBite</h1>
                <p className="text-sm text-emerald-100/80">Campus Canteen</p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl font-bold leading-snug tracking-tight text-white">
                Order fresh food without waiting in line.
              </h2>
              <p className="text-base text-emerald-100/85 leading-relaxed">
                Sign in to browse the canteen menu, place your order, see your exact wait time, and pick up when your token is ready.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              {[
                {
                  icon: Clock,
                  title: 'Clear wait estimates',
                  text: 'Know when your food will be ready before you walk over.'
                },
                {
                  icon: CheckCircle2,
                  title: 'One fair token queue',
                  text: 'Online and counter orders are prepared in arrival order.'
                },
                {
                  icon: ChefHat,
                  title: 'Built for students & staff',
                  text: 'Separate views so everyone only sees what they need.'
                }
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-emerald-200" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{feature.title}</p>
                      <p className="text-sm text-emerald-100/75 leading-relaxed">
                        {feature.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-sm text-emerald-100/60">
            Accounts are saved locally in this browser.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          {/* Mobile Brand */}
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#163A2E] text-white flex items-center justify-center font-extrabold text-base">
              QB
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">QueueBite</h1>
              <p className="text-xs text-slate-500">Campus Canteen</p>
            </div>
          </div>

          <div className="space-y-6 max-w-md w-full mx-auto">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to home</span>
              </button>
            )}

            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-slate-900">
                {mode === 'login' ? 'Sign in to QueueBite' : 'Create your account'}
              </h2>
              <p className="text-sm text-slate-600">
                {mode === 'login'
                  ? 'Enter your email and password to continue.'
                  : 'Register as a student or canteen staff member.'}
              </p>
            </div>

            {/* Segmented Mode Tabs */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2.5 text-sm font-semibold rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  {/* Account Role */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      I am a
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole('student')}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                          role === 'student'
                            ? 'bg-[#E8F2ED] border-[#163A2E] text-[#163A2E]'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <User className="w-4 h-4" />
                        <span>Student</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole('staff')}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                          role === 'staff'
                            ? 'bg-[#E8F2ED] border-[#163A2E] text-[#163A2E]'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <ChefHat className="w-4 h-4" />
                        <span>Staff</span>
                      </button>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-name"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Full name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
                    />
                  </div>

                  {/* Optional Roll No / Staff ID */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-campus-id"
                      className="block text-sm font-medium text-slate-700"
                    >
                      {role === 'staff' ? 'Staff ID' : 'Roll number'}{' '}
                      <span className="text-slate-400 font-normal">(optional)</span>
                    </label>
                    <input
                      id="auth-campus-id"
                      type="text"
                      value={campusId}
                      onChange={(e) => setCampusId(e.target.value)}
                      placeholder={role === 'staff' ? 'e.g. STF-102' : 'e.g. 24CSR045'}
                      className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
                    />
                  </div>
                </>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-email"
                  className="block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 6 : undefined}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'register' ? 'At least 6 characters' : 'Enter your password'
                    }
                    className="w-full px-4 py-2.5 pr-11 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Confirm password
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3 px-4 bg-[#163A2E] hover:bg-[#1E4D3D] disabled:opacity-60 text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors shadow-xs"
              >
                <span>
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-center text-sm text-slate-600 pt-1">
              {mode === 'login' ? (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-semibold text-[#163A2E] hover:underline"
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-[#163A2E] hover:underline"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

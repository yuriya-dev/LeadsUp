import React, { useState } from 'react';
import { Lock, Mail, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(formData.email, formData.password);
    } catch (err) {
      console.error(err);
      const message = err.message === 'Invalid login credentials'
        ? 'Email atau password salah.'
        : 'Login gagal. Silakan coba lagi.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 p-4 transition-colors duration-300">
      <Helmet>
        <title>Login | Predictive Lead Scoring Portal</title>
      </Helmet>

      <div className="w-full max-w-4xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden flex min-h-[540px] transition-colors duration-300">

        {/* ── LEFT PANEL ── */}
        <div
          className="hidden md:flex md:w-5/12 flex-col justify-between p-10 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 55%, #1e40af 100%)' }}
        >
          {/* Decorative blobs */}
          <span className="absolute -top-10 -left-10 w-48 h-48 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #93c5fd, transparent)' }} />
          <span className="absolute bottom-0 -right-8 w-64 h-64 rounded-full opacity-15"
            style={{ background: 'radial-gradient(circle, #60a5fa, transparent)' }} />

          {/* Dot grid top-left */}
          <div className="absolute top-8 left-8 grid grid-cols-5 gap-[6px] opacity-30">
            {Array.from({ length: 25 }).map((_, i) => (
              <span key={i} className="w-1 h-1 rounded-full bg-white" />
            ))}
          </div>

          {/* Dot grid bottom-left */}
          <div className="absolute bottom-16 left-8 grid grid-cols-5 gap-[6px] opacity-30">
            {Array.from({ length: 25 }).map((_, i) => (
              <span key={i} className="w-1 h-1 rounded-full bg-white" />
            ))}
          </div>

          {/* Decorative ring / orbit */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2">
            <div className="w-44 h-44 rounded-full border-4 border-white/20 relative flex items-end justify-center pb-2">
              <span className="absolute -top-3 right-0 w-7 h-7 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400/50" />
              <span className="w-20 h-20 rounded-full"
                style={{ background: 'linear-gradient(160deg, #38bdf8, #0ea5e9)' }} />
            </div>
          </div>

          {/* Floating shape top-right */}
          <div className="absolute top-10 right-10 flex gap-2 items-center opacity-80">
            <div className="w-1.5 h-14 rounded-full bg-white/50" />
            <div className="w-1.5 h-9 rounded-full bg-white/30" />
          </div>

          {/* Circle outline top-right */}
          <div className="absolute top-8 right-24 w-8 h-8 rounded-full border-2 border-white/40" />
          <span className="absolute top-11 right-20 w-2 h-2 rounded-full bg-cyan-300" />

          {/* Cross mark */}
          <span className="absolute bottom-24 left-16 text-white/40 text-2xl font-light select-none">✕</span>

          {/* Content */}
          <div className="relative z-10 mt-auto mb-8">
            <h1 className="text-4xl font-extrabold text-white leading-tight mb-3">
              Analisis Prospek<br />Dimulai di Sini
            </h1>
            <p className="text-blue-200 text-sm leading-relaxed max-w-xs">
              Platform prediktif berbasis AI untuk tim perbankan — identifikasi nasabah potensial dengan akurasi tinggi.
            </p>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 md:px-12">

          {/* Logo */}
          <h2 className="text-2xl sm:text-2xl md:text-4xl font-bold italic mb-2 text-center sm:text-left text-[#184b86] dark:text-white transition-colors">LeadsUp</h2>

          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-1">
            Halo! Selamat Datang Kembali
          </h2>
          <p className="text-sm text-slate-400 dark:text-slate-500 mb-8">
            Masuk ke Portal Predictive Lead Scoring
          </p>

          <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">

            {/* Error Alert */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-xl text-sm flex items-center gap-2 border border-red-200 dark:border-red-800">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-4 py-3 text-sm border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 transition-colors"
                  placeholder="nama@perusahaan.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-10 py-3 text-sm border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  id="remember-me"
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-50 dark:bg-slate-900"
                />
                <span className="text-sm text-slate-500 dark:text-slate-400">Ingat saya</span>
              </label>
              <span className="text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-medium">
                Lupa Password?
              </span>
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white shadow-md transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
              style={{
                background: isLoading
                  ? '#2563eb'
                  : 'linear-gradient(90deg, #2563eb, #1d4ed8)',
                boxShadow: '0 4px 14px 0 rgba(37,99,235,0.4)'
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                'Masuk'
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="mt-8 text-xs text-slate-400 dark:text-slate-500 text-center max-w-xs">
            Belum punya akun?{' '}
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Hubungi Administrator
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
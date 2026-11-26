import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, ArrowLeft, KeyRound } from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { adminLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrUsername.trim() || !password.trim()) {
      setError('Please provide administrator credentials.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const user = await adminLogin(emailOrUsername.trim(), password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setError('Access denied. Administrator privileges required.');
      }
    } catch (err: any) {
      setError(err.message || 'Administrator authentication failed. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] flex flex-col items-center justify-center p-6 selection:bg-amber-500 selection:text-black">
      {/* Background ambient lighting */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-red-950/20 blur-[140px] pointer-events-none" />
      <div className="absolute w-[300px] h-[300px] rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-br from-red-600 via-amber-600 to-amber-700 items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.4)] mb-2 border border-amber-500/30">
            <ShieldCheck className="w-9 h-9 text-slate-100" />
          </div>
          <div className="inline-block px-3 py-0.5 rounded-full bg-red-950/60 border border-red-500/40 text-[10px] font-mono uppercase tracking-widest text-red-300 font-bold mb-1">
            Restricted Access
          </div>
          <h1 className="font-rpg font-black text-2xl sm:text-3xl text-amber-400 tracking-wide">
            REALM OVERSEER PORTAL
          </h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Authorized Guild Administrators only. Authentication is verified through cryptographic server credentials.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-[#0d1019]/95 border border-slate-700/80 p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          {error && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs font-medium space-y-1"
            >
              <div className="font-bold flex items-center gap-1.5 text-rose-200">
                <Lock className="w-4 h-4 text-rose-400" /> Authorization Refused
              </div>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email or Username */}
            <div>
              <label
                htmlFor="admin-email-username"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Administrator Email or Username *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email-username"
                  type="text"
                  required
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="admin@liferpg.com or username"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 text-slate-100"
                />
              </div>
            </div>

            {/* Password with Visibility Toggle */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Secret Passphrase *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-red-600 via-amber-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-black font-rpg font-bold tracking-wider text-sm shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Validating Authority...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authenticate Administrator</span>
                </>
              )}
            </button>
          </form>

          {/* Back to Normal Login Link */}
          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded px-2 py-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Adventurer Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

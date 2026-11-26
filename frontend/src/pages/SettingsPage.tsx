import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { characterApi } from '../services/rpgServices';
import {
  Settings as SettingsIcon,
  User,
  Shield,
  LogOut,
  Save,
  Check,
  Calendar,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, character, setCharacter, logout } = useAuth();
  const navigate = useNavigate();

  const [heroName, setHeroName] = useState(character?.name || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroName.trim()) return;

    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const updated = await characterApi.updateCharacter({ name: heroName.trim() });
      setCharacter(updated);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update character name');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-amber-400" />
          <h2 className="font-rpg text-2xl font-bold text-slate-100">Hero & Account Settings</h2>
        </div>
        <p className="text-xs text-slate-400">Manage your persona and account configuration.</p>
      </div>

      {/* Hero Customization */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h3 className="font-rpg font-bold text-base text-slate-200 flex items-center gap-2">
          <Shield className="w-4 h-4 text-amber-400" />
          Hero Persona
        </h3>

        {success && (
          <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4" /> Hero name updated successfully.
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleUpdateName} className="space-y-4">
          <div>
            <label htmlFor="settings-character-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Character Display Name
            </label>
            <input
              id="settings-character-name"
              type="text"
              required
              value={heroName}
              onChange={(e) => setHeroName(e.target.value)}
              className="w-full max-w-md px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-all shadow-glow-gold disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Character Name'}
          </button>
        </form>
      </div>

      {/* Account Info */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h3 className="font-rpg font-bold text-base text-slate-200 flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" />
          Account Details
        </h3>

        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">Account Username</span>
            <p className="font-mono text-slate-200 font-bold text-sm">{user?.username}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">Email Address</span>
            <p className="font-mono text-slate-200 font-bold text-sm">{user?.email}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1 sm:col-span-2">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">Guild Initiation Date</span>
            <p className="text-slate-300 flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Session / Danger Zone */}
      <div className="p-6 rounded-2xl bg-rose-950/10 border border-rose-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-slate-200">End Adventure Session</h4>
          <p className="text-xs text-slate-400">Safely log out of your Life RPG account on this device.</p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-all shadow-md self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </div>
    </div>
  );
};

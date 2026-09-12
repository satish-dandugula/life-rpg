import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  Sparkles,
  Flame,
  Coins,
  Brain,
  ArrowRight,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0b0e14] text-slate-100 selection:bg-amber-500 selection:text-black">
      {/* Navigation Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-[#0b0e14]/80 backdrop-blur-md border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-glow-gold">
            <Shield className="w-6 h-6 text-black" />
          </div>
          <span className="font-rpg font-bold tracking-wider text-xl text-amber-400">LIFE RPG</span>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs tracking-wider transition-all shadow-glow-gold"
            >
              Enter Guild <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-all shadow-glow-gold"
              >
                Embark Now
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-32 max-w-5xl mx-auto text-center space-y-6">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Transform Mundane Productivity into Fantasy Glory
        </div>

        <h1 className="font-rpg text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-400">
          TURN YOUR LIFE INTO AN <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">EPIC RPG</span>
        </h1>

        <p className="max-w-2xl mx-auto text-slate-300 text-base sm:text-lg leading-relaxed">
          Traditional to-do apps feel like chores because real-world rewards take forever. Life RPG gives you
          instant game feedback: conquer real tasks to level up, earn gold, ignite streaks, and forge your hero.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-rpg font-bold tracking-wider text-sm shadow-glow-gold flex items-center justify-center gap-2 transition-all"
          >
            Create Your Character <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm transition-all flex items-center justify-center"
          >
            Log In to Existing Realm
          </Link>
        </div>
      </section>

      {/* Core Mechanics Showcase */}
      <section className="px-6 py-16 max-w-6xl mx-auto border-t border-slate-800/80">
        <div className="text-center space-y-2 mb-12">
          <h2 className="font-rpg text-2xl sm:text-3xl font-bold text-amber-400">The Rules of the Realm</h2>
          <p className="text-xs sm:text-sm text-slate-400">Powered by authoritative server-side mechanics and non-linear leveling.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-purple-500/40 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shadow-glow-purple">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-rpg font-bold text-lg text-slate-100">Non-Linear XP</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every level requires exponentially more dedication. Level 1 needs 100 XP, Level 5 demands 1,300 XP.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shadow-glow-gold">
              <Coins className="w-5 h-5" />
            </div>
            <h3 className="font-rpg font-bold text-lg text-slate-100">Gold Economy</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Earn virtual currency on quest conquest. Spend your earnings in the Bazaar for powerful potions and scrolls.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-orange-500/40 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-rpg font-bold text-lg text-slate-100">Activity Streaks</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Timezone-aware daily tracking. Complete at least one quest per calendar day to maintain unbroken momentum.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="font-rpg font-bold text-lg text-slate-100">4 RPG Virtues</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Targeted attribute growth: Intellect (coding), Strength (gym), Health (sleep/nutrition), Discipline (meditation).
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-slate-800/80 text-center text-xs text-slate-500">
        <p>© 2026 Life RPG. Full-stack production architecture with PostgreSQL persistence.</p>
      </footer>
    </div>
  );
};

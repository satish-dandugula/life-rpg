import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { characterApi, streakApi, historyApi } from '../services/rpgServices';
import {
  Shield,
  Brain,
  Dumbbell,
  HeartPulse,
  Zap,
  Flame,
  Coins,
  Award,
  Edit3,
  Check,
  X,
  Scroll,
} from 'lucide-react';

export const CharacterPage: React.FC = () => {
  const { setCharacter } = useAuth();
  const queryClient = useQueryClient();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const { data: character, isLoading } = useQuery({
    queryKey: ['character'],
    queryFn: async () => {
      const data = await characterApi.getCharacter();
      setCharacter(data);
      setNameInput(data.name);
      return data;
    },
  });

  const { data: streak } = useQuery({
    queryKey: ['streak'],
    queryFn: () => streakApi.getStreak(),
  });

  const { data: history } = useQuery({
    queryKey: ['history'],
    queryFn: () => historyApi.getHistory(),
  });

  const updateNameMutation = useMutation({
    mutationFn: (newName: string) => characterApi.updateCharacter({ name: newName }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['character'] });
      setCharacter(updated);
      setIsEditingName(false);
    },
  });

  const handleSaveName = () => {
    if (!nameInput.trim()) return;
    updateNameMutation.mutate(nameInput.trim());
  };

  const xpPercent = character
    ? Math.min(100, Math.round((character.current_xp / character.next_level_xp) * 100))
    : 0;

  if (isLoading) {
    return <div className="p-12 text-center text-xs text-slate-400">Loading hero archives...</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Hero Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-[#121929] to-slate-950 border border-slate-700/80 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar Shield Frame */}
          <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 p-1 shadow-glow-gold flex-shrink-0">
            <div className="w-full h-full rounded-2xl bg-[#0b0e14] flex items-center justify-center">
              <Shield className="w-12 h-12 text-amber-400" />
            </div>
            <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-md bg-purple-600 text-white font-mono font-bold text-[10px] border border-purple-400 shadow-md">
              LVL {character?.level}
            </div>
          </div>

          {/* Hero Name & Titles */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    aria-label="Character name"
                    className="px-3 py-1 rounded-lg bg-slate-950 border border-amber-500 text-base font-bold text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  />
                  <button
                    onClick={handleSaveName}
                    disabled={updateNameMutation.isPending}
                    aria-label="Save character name"
                    className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setNameInput(character?.name || '');
                      setIsEditingName(false);
                    }}
                    aria-label="Cancel editing character name"
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center sm:justify-start gap-3">
                  <h2 className="font-rpg text-2xl sm:text-3xl font-bold text-amber-400 tracking-wide">
                    {character?.name}
                  </h2>
                  <button
                    onClick={() => setIsEditingName(true)}
                    className="p-1 rounded text-slate-500 hover:text-amber-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    title="Change Character Name"
                    aria-label="Change character name"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-400">
              Honored Adventurer of the Life RPG Productivity Guild
            </p>

            {/* Quick Stats Bar */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-950/40 border border-amber-500/40 text-amber-300 font-mono font-bold text-xs shadow-glow-gold">
                <Coins className="w-4 h-4 text-amber-400" />
                {(character?.gold ?? 0).toLocaleString()} GOLD
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-950/40 border border-orange-500/30 text-orange-300 font-mono font-bold text-xs">
                <Flame className="w-4 h-4 text-orange-400" />
                {streak?.current_streak ?? 0} DAY STREAK
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-950/40 border border-purple-500/30 text-purple-300 font-mono font-bold text-xs">
                <Award className="w-4 h-4 text-purple-400" />
                {(character?.total_xp ?? 0).toLocaleString()} TOTAL XP
              </div>
            </div>
          </div>
        </div>

        {/* Level Progression Bar */}
        <div className="mt-6 pt-6 border-t border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-300">Level {character?.level} Ascension Progress</span>
            <span className="text-purple-300 font-mono">
              {character?.current_xp} / {character?.next_level_xp} XP ({xpPercent}%)
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-amber-400 rounded-full transition-all duration-500 shadow-glow-purple"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4 Core Attributes Grid */}
      <div className="space-y-3">
        <h3 className="font-rpg text-lg font-bold text-slate-100 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          RPG Character Virtues
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          {[
            {
              name: 'Intellect',
              val: character?.intellect ?? 10,
              icon: Brain,
              color: 'text-blue-400',
              border: 'border-blue-500/40',
              bg: 'bg-blue-950/20',
              desc: 'Grown by conquering Coding, Tech, Studying, and Reading quests.',
            },
            {
              name: 'Strength',
              val: character?.strength ?? 10,
              icon: Dumbbell,
              color: 'text-red-400',
              border: 'border-red-500/40',
              bg: 'bg-red-950/20',
              desc: 'Grown by completing Gym, Calisthenics, and Heavy Workouts.',
            },
            {
              name: 'Health',
              val: character?.health ?? 10,
              icon: HeartPulse,
              color: 'text-emerald-400',
              border: 'border-emerald-500/40',
              bg: 'bg-emerald-950/20',
              desc: 'Nourished by Running, Clean Nutrition, Sleep, and Walking.',
            },
            {
              name: 'Discipline',
              val: character?.discipline ?? 10,
              icon: Zap,
              color: 'text-orange-400',
              border: 'border-orange-500/40',
              bg: 'bg-orange-950/20',
              desc: 'Tempered by Meditation, Deep Focus sessions, and Habit Mastery.',
            },
          ].map((attr) => {
            const Icon = attr.icon;
            return (
              <div
                key={attr.name}
                className={`p-5 rounded-2xl ${attr.bg} border ${attr.border} space-y-2 shadow-lg`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl bg-slate-900/80 ${attr.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-rpg font-bold text-base text-slate-100">{attr.name}</span>
                  </div>
                  <span className="font-mono text-2xl font-bold text-slate-100">{attr.val}</span>
                </div>
                <p className="text-xs text-slate-400">{attr.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lifetime Achievements & Records */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h4 className="font-rpg text-base font-bold text-slate-200 flex items-center gap-2">
          <Scroll className="w-5 h-5 text-amber-400" />
          Guild Career Records
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Quests Conquered</p>
            <p className="text-xl font-bold font-mono text-amber-400 mt-1">{history?.length ?? 0}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Total XP Earned</p>
            <p className="text-xl font-bold font-mono text-purple-400 mt-1">{(character?.total_xp ?? 0).toLocaleString()}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Active Streak</p>
            <p className="text-xl font-bold font-mono text-orange-400 mt-1">{streak?.current_streak ?? 0} Days</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Peak Streak Record</p>
            <p className="text-xl font-bold font-mono text-emerald-400 mt-1">{streak?.longest_streak ?? 0} Days</p>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { questApi, characterApi, streakApi } from '../services/rpgServices';
import { QuestModal } from '../components/quest/QuestModal';
import { LevelUpModal } from '../components/character/LevelUpModal';
import {
  Sparkles,
  Plus,
  Flame,
  Brain,
  Dumbbell,
  HeartPulse,
  Zap,
  CheckCircle2,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { setCharacter, setStreak } = useAuth();
  const queryClient = useQueryClient();

  const [questModalOpen, setQuestModalOpen] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{
    isOpen: boolean;
    newLevel: number;
    levelsGained: number;
    attributeName: string;
    attributeGained: number;
  }>({
    isOpen: false,
    newLevel: 1,
    levelsGained: 0,
    attributeName: '',
    attributeGained: 0,
  });

  // Fetch live character data
  const { data: character } = useQuery({
    queryKey: ['character'],
    queryFn: async () => {
      const data = await characterApi.getCharacter();
      setCharacter(data);
      return data;
    },
  });

  // Fetch live streak data
  const { data: streakData } = useQuery({
    queryKey: ['streak'],
    queryFn: async () => {
      const data = await streakApi.getStreak();
      setStreak({ current_streak: data.current_streak, longest_streak: data.longest_streak });
      return data;
    },
  });

  // Fetch active pending quests
  const { data: activeQuests, isLoading: questsLoading } = useQuery({
    queryKey: ['quests', { isCompleted: false }],
    queryFn: () => questApi.getQuests(false),
  });

  // Quest completion mutation
  const completeMutation = useMutation({
    mutationFn: (questId: number) => questApi.completeQuest(questId),
    onSuccess: (result) => {
      // Invalidate caches to refresh data across all pages
      queryClient.invalidateQueries({ queryKey: ['quests'] });
      queryClient.invalidateQueries({ queryKey: ['character'] });
      queryClient.invalidateQueries({ queryKey: ['streak'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });

      // Update local context
      setCharacter(result.character);
      setStreak({ current_streak: result.current_streak, longest_streak: streakData?.longest_streak ?? result.current_streak });

      // Check for level up
      if (result.level_up_occurred) {
        setLevelUpData({
          isOpen: true,
          newLevel: result.new_level,
          levelsGained: result.levels_gained,
          attributeName: result.attribute_name,
          attributeGained: result.attribute_gained,
        });
      }
    },
  });

  // Create quest mutation
  const createQuestMutation = useMutation({
    mutationFn: (data: { title: string; description?: string; category: string; difficulty: string }) =>
      questApi.createQuest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quests'] });
    },
  });

  const xpPercent = character
    ? Math.min(100, Math.round((character.current_xp / character.next_level_xp) * 100))
    : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Level-Up Celebration Fanfare Modal */}
      <LevelUpModal
        isOpen={levelUpData.isOpen}
        onClose={() => setLevelUpData((prev) => ({ ...prev, isOpen: false }))}
        newLevel={levelUpData.newLevel}
        levelsGained={levelUpData.levelsGained}
        attributeName={levelUpData.attributeName}
        attributeGained={levelUpData.attributeGained}
      />

      {/* Create Quest Modal */}
      <QuestModal
        isOpen={questModalOpen}
        onClose={() => setQuestModalOpen(false)}
        onSubmit={async (data) => {
          await createQuestMutation.mutateAsync(data);
        }}
      />

      {/* Hero Progression Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-[#131b2c] to-slate-900 border border-slate-800 p-6 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold font-rpg tracking-wider text-sm shadow-sm">
                  LEVEL {character?.level ?? 1}
                </span>
                <span className="text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  Ascension Progress
                </span>
              </div>
              <span className="font-mono text-xs text-purple-300 font-semibold">
                {character?.current_xp ?? 0} / {character?.next_level_xp ?? 100} XP ({xpPercent}%)
              </span>
            </div>

            {/* Glowing XP Bar */}
            <div className="relative h-4 w-full rounded-full bg-slate-800/80 overflow-hidden border border-slate-700/50">
              <div
                className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-amber-400 rounded-full transition-all duration-500 ease-out shadow-glow-purple"
                style={{ width: `${xpPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
              <span>Total Lifetime XP: {(character?.total_xp ?? 0).toLocaleString()} XP</span>
              <span>XP to Level {(character?.level ?? 1) + 1}: {((character?.next_level_xp ?? 100) - (character?.current_xp ?? 0))} XP remaining</span>
            </div>
          </div>
        </div>
      </div>

      {/* Attributes & Streak Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            name: 'Intellect',
            val: character?.intellect ?? 10,
            icon: Brain,
            color: 'text-blue-400',
            border: 'border-blue-500/30',
            bg: 'bg-blue-950/20',
            desc: 'Coding & Study',
          },
          {
            name: 'Strength',
            val: character?.strength ?? 10,
            icon: Dumbbell,
            color: 'text-red-400',
            border: 'border-red-500/30',
            bg: 'bg-red-950/20',
            desc: 'Gym & Fitness',
          },
          {
            name: 'Health',
            val: character?.health ?? 10,
            icon: HeartPulse,
            color: 'text-emerald-400',
            border: 'border-emerald-500/30',
            bg: 'bg-emerald-950/20',
            desc: 'Nutrition & Sleep',
          },
          {
            name: 'Discipline',
            val: character?.discipline ?? 10,
            icon: Zap,
            color: 'text-orange-400',
            border: 'border-orange-500/30',
            bg: 'bg-orange-950/20',
            desc: 'Focus & Habits',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className={`p-4 rounded-xl ${stat.bg} border ${stat.border} flex items-center justify-between shadow-md`}>
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">{stat.name}</p>
                <p className="text-2xl font-bold font-mono text-slate-100 mt-0.5">{stat.val}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{stat.desc}</p>
              </div>
              <div className={`p-2.5 rounded-xl bg-slate-900/80 ${stat.color} shadow-sm`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Streak 7-Day Calendar Strip */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>{streakData?.current_streak ?? 0} Day Momentum</span>
              <span className="text-xs text-slate-500 font-normal">
                (Longest: {streakData?.longest_streak ?? 0} days)
              </span>
            </h4>
            <p className="text-xs text-slate-400">Complete quests daily to maintain your streak multiplier.</p>
          </div>
        </div>

        {/* 7-day indicators */}
        <div className="flex items-center gap-2">
          {streakData?.recent_7_days?.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                title={`${day.date}: ${day.completed ? 'Completed' : 'No activity'}`}
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold font-mono transition-all ${
                  day.completed
                    ? 'bg-amber-500 text-black shadow-glow-gold'
                    : 'bg-slate-800 text-slate-500 border border-slate-700/60'
                }`}
              >
                {day.completed ? '🔥' : idx + 1}
              </div>
              <span className="text-[9px] text-slate-500 uppercase">
                {new Date(day.date).toLocaleDateString(undefined, { weekday: 'narrow' })}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Active Quests Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Active Daily Quests
            </h3>
            <p className="text-xs text-slate-400">Overcome challenges to claim authoritative XP and Gold.</p>
          </div>
          <button
            onClick={() => setQuestModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs tracking-wider transition-all shadow-glow-gold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Forge Quest
          </button>
        </div>

        {questsLoading ? (
          <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
            Consulting Guild quest archives...
          </div>
        ) : activeQuests && activeQuests.length > 0 ? (
          <div className="grid gap-3">
            {activeQuests.map((quest) => (
              <div
                key={quest.id}
                className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 hover:border-amber-500/40 transition-all shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                        quest.difficulty === 'Epic'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : quest.difficulty === 'Hard'
                          ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                          : quest.difficulty === 'Medium'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {quest.difficulty}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      • {quest.category} (+{quest.expected_attribute} {quest.attribute_target})
                    </span>
                  </div>
                  <h4 className="text-base font-semibold text-slate-100">{quest.title}</h4>
                  {quest.description && <p className="text-xs text-slate-400">{quest.description}</p>}
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="flex items-center gap-2.5 text-xs font-mono">
                    <span className="text-purple-400 font-bold">+{quest.expected_xp} XP</span>
                    <span className="text-amber-400 font-bold">+{quest.expected_gold} Gold</span>
                  </div>
                  <button
                    onClick={() => completeMutation.mutate(quest.id)}
                    disabled={completeMutation.isPending}
                    aria-label={`Complete quest ${quest.title}`}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md hover:shadow-emerald-500/20 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Complete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="font-rpg text-base font-bold text-slate-200">No active quests in your journal</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              You are ready for new adventures. Forge your first productivity quest to earn XP and ascend!
            </p>
            <button
              onClick={() => setQuestModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-all shadow-glow-gold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Forge First Quest
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

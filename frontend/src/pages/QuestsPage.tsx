import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { questApi } from '../services/rpgServices';
import { Quest } from '../types';
import { QuestModal } from '../components/quest/QuestModal';
import { LevelUpModal } from '../components/character/LevelUpModal';
import {
  Plus,
  CheckCircle2,
  Trash2,
  Edit2,
  Search,
} from 'lucide-react';

export const QuestsPage: React.FC = () => {
  const { setCharacter, setStreak } = useAuth();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);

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

  // Query quests
  const { data: quests, isLoading } = useQuery({
    queryKey: ['quests', { statusFilter, categoryFilter }],
    queryFn: () => {
      const isCompleted = statusFilter === 'all' ? undefined : statusFilter === 'completed';
      const category = categoryFilter === 'all' ? undefined : categoryFilter;
      return questApi.getQuests(isCompleted, category);
    },
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: { title: string; description?: string; category: string; difficulty: string }) =>
      questApi.createQuest(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quests'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => questApi.updateQuest(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quests'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => questApi.deleteQuest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quests'] }),
  });

  const completeMutation = useMutation({
    mutationFn: (id: number) => questApi.completeQuest(id),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['quests'] });
      queryClient.invalidateQueries({ queryKey: ['character'] });
      queryClient.invalidateQueries({ queryKey: ['streak'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });

      setCharacter(result.character);
      setStreak({ current_streak: result.current_streak, longest_streak: result.current_streak });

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

  const filteredQuests = quests?.filter((q) =>
    searchQuery.trim() ? q.title.toLowerCase().includes(searchQuery.toLowerCase()) : true
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Level Up Fanfare */}
      <LevelUpModal
        isOpen={levelUpData.isOpen}
        onClose={() => setLevelUpData((prev) => ({ ...prev, isOpen: false }))}
        newLevel={levelUpData.newLevel}
        levelsGained={levelUpData.levelsGained}
        attributeName={levelUpData.attributeName}
        attributeGained={levelUpData.attributeGained}
      />

      {/* Quest Modal */}
      <QuestModal
        isOpen={modalOpen}
        questToEdit={editingQuest}
        onClose={() => {
          setModalOpen(false);
          setEditingQuest(null);
        }}
        onSubmit={async (data) => {
          if (editingQuest) {
            await updateMutation.mutateAsync({ id: editingQuest.id, data });
          } else {
            await createMutation.mutateAsync(data);
          }
        }}
      />

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-rpg text-2xl font-bold text-slate-100">Hero Quest Log</h2>
          <p className="text-xs text-slate-400">Manage and conquer your daily real-world missions.</p>
        </div>

        <button
          onClick={() => {
            setEditingQuest(null);
            setModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-all shadow-glow-gold self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Forge New Quest
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search quests by title"
            placeholder="Search quests by title..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 w-full md:w-auto justify-center">
          {(['all', 'pending', 'completed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all ${
                statusFilter === status
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter quests by category"
          className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 w-full md:w-auto"
        >
          <option value="all">All Categories</option>
          <option value="Coding">Coding</option>
          <option value="Gym">Gym</option>
          <option value="Running">Running</option>
          <option value="Meditation">Meditation</option>
          <option value="Studying">Studying</option>
          <option value="Reading">Reading</option>
          <option value="Focus">Focus</option>
        </select>
      </div>

      {/* Quest Cards Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
          Consulting quest scrolls...
        </div>
      ) : filteredQuests && filteredQuests.length > 0 ? (
        <div className="grid gap-3">
          {filteredQuests.map((quest) => (
            <div
              key={quest.id}
              className={`p-4 rounded-xl border transition-all ${
                quest.is_completed
                  ? 'bg-slate-900/40 border-slate-800 opacity-60'
                  : 'bg-slate-900/90 border-slate-700/60 hover:border-amber-500/40 shadow-lg'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                    {quest.is_completed && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
                        Conquered
                      </span>
                    )}
                  </div>

                  <h4 className={`text-base font-semibold ${quest.is_completed ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                    {quest.title}
                  </h4>
                  {quest.description && <p className="text-xs text-slate-400">{quest.description}</p>}
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-purple-400 font-bold">+{quest.expected_xp} XP</span>
                    <span className="text-amber-400 font-bold">+{quest.expected_gold} Gold</span>
                  </div>

                  {!quest.is_completed && (
                    <>
                      <button
                        onClick={() => {
                          setEditingQuest(quest);
                          setModalOpen(true);
                        }}
                        aria-label={`Edit quest ${quest.title}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                        title="Edit Quest"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => completeMutation.mutate(quest.id)}
                        disabled={completeMutation.isPending}
                        aria-label={`Complete quest ${quest.title}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Complete
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => deleteMutation.mutate(quest.id)}
                    aria-label={`Delete quest ${quest.title}`}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    title="Delete Quest"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center text-xs text-slate-400 rounded-2xl bg-slate-900/30 border border-slate-800">
          No quests match the selected filters. Forge a quest to populate your log!
        </div>
      )}
    </div>
  );
};

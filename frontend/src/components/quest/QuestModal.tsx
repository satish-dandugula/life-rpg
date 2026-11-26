import React, { useState, useEffect } from 'react';
import { Quest } from '../../types';
import { X, Sparkles, Coins, Brain, Dumbbell, HeartPulse, Zap } from 'lucide-react';

interface QuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; description?: string; category: string; difficulty: string }) => Promise<void>;
  questToEdit?: Quest | null;
}

const CATEGORIES = [
  { name: 'Coding', icon: Brain, attribute: 'Intellect' },
  { name: 'Tech', icon: Brain, attribute: 'Intellect' },
  { name: 'Studying', icon: Brain, attribute: 'Intellect' },
  { name: 'Reading', icon: Brain, attribute: 'Intellect' },
  { name: 'Gym', icon: Dumbbell, attribute: 'Strength' },
  { name: 'Strength', icon: Dumbbell, attribute: 'Strength' },
  { name: 'Calisthenics', icon: Dumbbell, attribute: 'Strength' },
  { name: 'Sports', icon: Dumbbell, attribute: 'Strength' },
  { name: 'Running', icon: HeartPulse, attribute: 'Health' },
  { name: 'Nutrition', icon: HeartPulse, attribute: 'Health' },
  { name: 'Sleep', icon: HeartPulse, attribute: 'Health' },
  { name: 'Walking', icon: HeartPulse, attribute: 'Health' },
  { name: 'Meditation', icon: Zap, attribute: 'Discipline' },
  { name: 'Focus', icon: Zap, attribute: 'Discipline' },
  { name: 'Organization', icon: Zap, attribute: 'Discipline' },
  { name: 'Other', icon: Zap, attribute: 'Discipline' },
];

const DIFFICULTIES = [
  { name: 'Easy', xp: 50, gold: 20, attr: 2, desc: 'Quick habit or chore (10-25m)' },
  { name: 'Medium', xp: 100, gold: 45, attr: 5, desc: 'Focused dedicated session (30-60m)' },
  { name: 'Hard', xp: 250, gold: 110, attr: 12, desc: 'Challenging deep-work milestone (2-4h)' },
  { name: 'Epic', xp: 500, gold: 250, attr: 30, desc: 'Major breakthrough feat or project' },
];

export const QuestModal: React.FC<QuestModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  questToEdit,
}) => {
  const [title, setTitle] = useState(questToEdit?.title || '');
  const [description, setDescription] = useState(questToEdit?.description || '');
  const [category, setCategory] = useState(questToEdit?.category || 'Coding');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Epic'>(
    (questToEdit?.difficulty as any) || 'Medium'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentDiff = DIFFICULTIES.find(d => d.name === difficulty) || DIFFICULTIES[1];
  const currentCat = CATEGORIES.find(c => c.name.toLowerCase() === category.toLowerCase()) || CATEGORIES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide an inspiring quest title.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        difficulty,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to forge quest');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-[#0f1422] border border-slate-700/80 shadow-2xl p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 id="quest-modal-title" className="font-rpg font-bold text-xl text-amber-400">
              {questToEdit ? 'Modify Quest' : 'Forge New Quest'}
            </h3>
            <p className="text-xs text-slate-400">Turn a real-life ambition into an achievable RPG trial.</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close quest modal"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Title */}
          <div>
            <label htmlFor="quest-title-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Quest Title *
            </label>
            <input
              id="quest-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Master TypeScript Generics, 5km Morning Run"
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="quest-desc-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Description / Notes (Optional)
            </label>
            <textarea
              id="quest-desc-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Specific victory criteria or guidelines..."
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500"
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="quest-cat-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Category & Virtue Alignment
            </label>
            <select
              id="quest-cat-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm focus:outline-none focus:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500 text-slate-200"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name} ➔ Boosts {cat.attribute}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Difficulty Tier
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DIFFICULTIES.map((diff) => {
                const isSelected = difficulty === diff.name;
                return (
                  <button
                    type="button"
                    key={diff.name}
                    onClick={() => setDifficulty(diff.name as any)}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500/80 shadow-sm'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400'
                    }`}
                  >
                    <p className={`text-xs font-bold ${isSelected ? 'text-amber-400' : 'text-slate-300'}`}>
                      {diff.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{diff.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expected Server Rewards Banner */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-purple-950/30 via-slate-900 to-amber-950/30 border border-slate-700/60 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">Authoritative Rewards</span>
              <div className="flex items-center gap-3 mt-1 font-mono font-bold">
                <span className="text-purple-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />+{currentDiff.xp} XP
                </span>
                <span className="text-amber-400 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" />+{currentDiff.gold} Gold
                </span>
                <span className="text-blue-400 flex items-center gap-1">
                  +{currentDiff.attr} {currentCat.attribute}
                </span>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-all shadow-glow-gold disabled:opacity-50"
            >
              {submitting ? 'Forging...' : questToEdit ? 'Save Changes' : 'Embark on Quest'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

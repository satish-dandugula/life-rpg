import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Zap, Award, Sparkles, Check } from 'lucide-react';

interface LevelUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  newLevel: number;
  levelsGained: number;
  attributeName: string;
  attributeGained: number;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  isOpen,
  onClose,
  newLevel,
  levelsGained,
  attributeName,
  attributeGained,
}) => {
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

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="levelup-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 15 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl bg-gradient-to-b from-[#1a1c2e] via-[#101424] to-[#0a0d18] border-2 border-amber-500/50 p-6 text-center shadow-[0_0_50px_rgba(245,158,11,0.4)]"
        >
          {/* Ambient Top Glow */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

          {/* Animated Emblem */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.1, damping: 12 }}
            className="mx-auto mb-4 w-20 h-20 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 p-1 shadow-glow-gold flex items-center justify-center"
          >
            <div className="w-full h-full rounded-full bg-[#0b0e14] flex items-center justify-center">
              <Star className="w-10 h-10 text-amber-400 animate-pulse fill-amber-400/30" />
            </div>
          </motion.div>

          {/* Title & Celebration */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
                Heroic Ascension
              </span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <h2 id="levelup-modal-title" className="font-rpg text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500">
              LEVEL UP!
            </h2>
            <p className="text-slate-300 text-sm mt-1">
              You have risen to <span className="font-bold text-amber-400 font-rpg text-base">Level {newLevel}</span>!
              {levelsGained > 1 && (
                <span className="block text-xs text-purple-400 font-semibold mt-0.5">
                  (+{levelsGained} Levels Skipped in One Epic Feat!)
                </span>
              )}
            </p>
          </motion.div>

          {/* Stat Boosts Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="my-5 p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-400" />
                Hero Level
              </span>
              <span className="font-mono font-bold text-purple-300">
                {newLevel - levelsGained} ➔ <span className="text-amber-400">{newLevel}</span>
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                {attributeName} Virtue
              </span>
              <span className="font-mono font-bold text-emerald-400">
                +{attributeGained} Points
              </span>
            </div>
          </motion.div>

          {/* Claim / Continue Button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            onClick={onClose}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-rpg font-bold tracking-wider text-sm shadow-glow-gold transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Claim Glory & Continue
          </motion.button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

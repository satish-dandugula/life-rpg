import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { shopApi } from '../services/rpgServices';
import {
  ShoppingBag,
  Coins,
  Sparkles,
  HeartPulse,
  Brain,
  Dumbbell,
  ScrollText,
  Check,
  AlertTriangle,
} from 'lucide-react';

const RARITY_STYLES = {
  Common: { border: 'border-slate-700', bg: 'bg-slate-900/60', badge: 'bg-slate-800 text-slate-300' },
  Uncommon: { border: 'border-emerald-500/40', bg: 'bg-emerald-950/20', badge: 'bg-emerald-500/20 text-emerald-300' },
  Rare: { border: 'border-blue-500/40', bg: 'bg-blue-950/20', badge: 'bg-blue-500/20 text-blue-300' },
  Epic: { border: 'border-purple-500/50', bg: 'bg-purple-950/20', badge: 'bg-purple-500/20 text-purple-300' },
  Legendary: { border: 'border-amber-500/60', bg: 'bg-amber-950/20', badge: 'bg-amber-500/20 text-amber-300' },
};

const ICON_MAP: Record<string, any> = {
  HeartPulse,
  Brain,
  Dumbbell,
  ScrollText,
  Sparkles,
};

export const ShopPage: React.FC = () => {
  const { character, setCharacter } = useAuth();
  const queryClient = useQueryClient();

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const { data: items, isLoading } = useQuery({
    queryKey: ['shop_items'],
    queryFn: () => shopApi.getItems(),
  });

  const purchaseMutation = useMutation({
    mutationFn: (itemId: number) => shopApi.purchaseItem(itemId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['character'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      if (character) {
        setCharacter({ ...character, gold: data.remaining_gold });
      }
      setNotification({
        type: 'success',
        message: `Acquired ${data.item.name}! Added to your inventory.`,
      });
      setTimeout(() => setNotification(null), 4000);
    },
    onError: (err: any) => {
      setNotification({
        type: 'error',
        message: err.message || 'Purchase failed.',
      });
      setTimeout(() => setNotification(null), 4000);
    },
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-amber-950/30 via-slate-900 to-slate-900 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-amber-400" />
            <h2 className="font-rpg text-2xl font-bold text-amber-400">The Guild Bazaar</h2>
          </div>
          <p className="text-xs text-slate-400">Spend hard-earned quest gold on mystical relics and boosters.</p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-950/50 border border-amber-500/40 text-amber-300 font-mono font-bold text-sm shadow-glow-gold self-start sm:self-auto">
          <Coins className="w-5 h-5 text-amber-400" />
          <span>{(character?.gold ?? 0).toLocaleString()} GOLD AVAILABLE</span>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
          }`}
        >
          {notification.type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {notification.message}
        </div>
      )}

      {/* Items Catalog */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
          Opening merchant wares...
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items?.map((item) => {
            const rarityStyle = RARITY_STYLES[item.rarity as keyof typeof RARITY_STYLES] || RARITY_STYLES.Common;
            const IconComponent = ICON_MAP[item.icon] || Sparkles;
            const canAfford = (character?.gold ?? 0) >= item.price;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border ${rarityStyle.border} ${rarityStyle.bg} flex flex-col justify-between shadow-xl transition-all hover:scale-[1.01]`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded ${rarityStyle.badge}`}>
                      {item.rarity}
                    </span>
                    <span className="text-xs font-mono text-slate-400">+{item.effect_value} {item.effect_type}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-700/60 text-amber-400 shadow-sm">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-rpg font-bold text-base text-slate-100">{item.name}</h4>
                      <p className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1 mt-0.5">
                        <Coins className="w-3.5 h-3.5" />
                        {item.price} Gold
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80">
                  <button
                    onClick={() => purchaseMutation.mutate(item.id)}
                    disabled={!canAfford || purchaseMutation.isPending}
                    aria-label={canAfford ? `Purchase ${item.name} for ${item.price} Gold` : `Insufficient gold for ${item.name}`}
                    className={`w-full py-2.5 rounded-xl font-semibold text-xs tracking-wider transition-all flex items-center justify-center gap-2 ${
                      canAfford
                        ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-glow-gold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500'
                        : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-4 h-4" />
                    {canAfford ? `Purchase for ${item.price} Gold` : 'Insufficient Gold'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { inventoryApi } from '../services/rpgServices';
import {
  Package,
  Sparkles,
  HeartPulse,
  Brain,
  Dumbbell,
  ScrollText,
  ArrowRight,
  Clock,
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

export const InventoryPage: React.FC = () => {
  const { data: inventory, isLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => inventoryApi.getInventory(),
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900/80 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-amber-400" />
            <h2 className="font-rpg text-2xl font-bold text-slate-100">Hero Inventory</h2>
          </div>
          <p className="text-xs text-slate-400">All relics, potions, and scrolls acquired on your productivity journey.</p>
        </div>

        <Link
          to="/shop"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-all self-start sm:self-auto"
        >
          Visit Bazaar <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Inventory Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
          Opening hero backpack...
        </div>
      ) : inventory && inventory.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {inventory.map((entry) => {
            const item = entry.item;
            const rarityStyle = RARITY_STYLES[item.rarity as keyof typeof RARITY_STYLES] || RARITY_STYLES.Common;
            const IconComponent = ICON_MAP[item.icon] || Sparkles;

            return (
              <div
                key={entry.id}
                className={`p-5 rounded-2xl border ${rarityStyle.border} ${rarityStyle.bg} space-y-3 shadow-xl`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded ${rarityStyle.badge}`}>
                    {item.rarity}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-mono font-bold">
                    Qty: {entry.quantity}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-amber-400">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-rpg font-bold text-base text-slate-100">{item.name}</h4>
                    <span className="text-xs font-mono text-emerald-400 font-semibold">
                      +{item.effect_value} {item.effect_type} Boost
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Acquired
                  </span>
                  <span>{new Date(entry.purchased_at).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-16 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <h4 className="font-rpg text-base font-bold text-slate-200">Your pack is currently empty</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Earn gold by completing quests and spend it at the Guild Bazaar to store powerful relics here.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-all shadow-glow-gold"
          >
            Go to Bazaar
          </Link>
        </div>
      )}
    </div>
  );
};

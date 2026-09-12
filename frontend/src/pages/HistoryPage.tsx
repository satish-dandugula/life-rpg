import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { historyApi } from '../services/rpgServices';
import {
  Activity,
  Flame,
  Calendar,
} from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const { data: history, isLoading } = useQuery({
    queryKey: ['history'],
    queryFn: () => historyApi.getHistory(),
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
        <div className="flex items-center gap-2">
          <Activity className="w-6 h-6 text-amber-400" />
          <h2 className="font-rpg text-2xl font-bold text-slate-100">Heroic Chronicle Log</h2>
        </div>
        <p className="text-xs text-slate-400">
          An immutable chronicle of every task, victory, and reward earned across your lifetime.
        </p>
      </div>

      {/* History Timeline / Table */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
          Opening ancient history scrolls...
        </div>
      ) : history && history.length > 0 ? (
        <div className="space-y-3">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Conquered
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    {new Date(entry.completed_at).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <h4 className="text-base font-semibold text-slate-200">{entry.quest_title}</h4>
              </div>

              {/* Rewards Earned */}
              <div className="flex items-center gap-3 self-end sm:self-center">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-purple-400 font-bold">+{entry.xp_awarded} XP</span>
                  <span className="text-amber-400 font-bold">+{entry.gold_awarded} Gold</span>
                  <span className="text-blue-400 font-medium">+{entry.attribute_awarded}</span>
                </div>

                <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-400 text-xs font-mono font-bold">
                  <Flame className="w-3.5 h-3.5" />
                  {entry.streak_value}d
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-16 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
            <Activity className="w-6 h-6" />
          </div>
          <h4 className="font-rpg text-base font-bold text-slate-200">No Chronicle Entries Yet</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Complete your first quest from the Dashboard or Quest Log to record your heroic milestone here.
          </p>
        </div>
      )}
    </div>
  );
};

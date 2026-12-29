import React from 'react';
import { X, Zap } from 'lucide-react';
import {
  buildWeakSpotPracticePassage,
  computeKeyErrorRates,
  computePairTimings,
} from '../lib/typingAnalytics';
import type { KeyEventRecord } from '../types';

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

interface WeakSpotsModalProps {
  timelines: KeyEventRecord[][];
  onPracticeWeakSpots: (text: string) => void;
  onClose: () => void;
}

export const WeakSpotsModal: React.FC<WeakSpotsModalProps> = ({
  timelines,
  onPracticeWeakSpots,
  onClose,
}) => {
  const ready = timelines.length >= 3;
  const keyStats = computeKeyErrorRates(timelines, 3);
  const slowPairs = computePairTimings(timelines, 3).slice(0, 5);

  const keyColor = (k: string) => {
    const stat = keyStats.get(k);
    if (!stat) return 'bg-slate-200 text-slate-600';
    if (stat.errorRatePct >= 15) return 'bg-rose-500 text-white';
    if (stat.errorRatePct >= 6) return 'bg-amber-400 text-indigo-950';
    return 'bg-emerald-400 text-indigo-950';
  };

  return (
    <div className="fixed inset-0 z-50 bg-indigo-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-xl w-full rounded-3xl bg-white border-2 border-indigo-950/20 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">Weak Spots Heatmap</h2>
          <button type="button" onClick={onClose} aria-label="Close weak spots" className="p-1 text-slate-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!ready ? (
          <p className="text-sm font-semibold text-violet-700 py-8 text-center">
            Not enough data yet for this — complete {3 - timelines.length} more attempt(s).
          </p>
        ) : (
          <>
            <div className="space-y-1.5">
              {ROWS.map((row, idx) => (
                <div key={idx} className="flex justify-center gap-1">
                  {row.map((k) => (
                    <span
                      key={k}
                      title={
                        keyStats.has(k)
                          ? `${k.toUpperCase()}: ${keyStats.get(k)!.errorRatePct}% error rate`
                          : `${k.toUpperCase()}: Not enough data yet`
                      }
                      className={`w-8 h-9 rounded-lg flex items-center justify-center font-mono-type text-xs font-bold uppercase ${keyColor(k)}`}
                    >
                      {k}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase text-slate-500">Your 5 trickiest letter-pairs</h3>
              {slowPairs.length === 0 ? (
                <p className="text-xs text-slate-500">Not enough data yet for pair timings.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-mono-type">
                  {slowPairs.map((p) => (
                    <div key={p.pair} className="rounded-xl bg-amber-50 px-3 py-1.5 flex justify-between">
                      <span>
                        {p.pair[0]} → {p.pair[1]}
                      </span>
                      <strong>{p.avgMs}ms avg</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const topErrorKeys = Array.from(keyStats.values())
                  .sort((a, b) => b.errorRatePct - a.errorRatePct)
                  .slice(0, 4)
                  .map((s) => s.key);
                const text = buildWeakSpotPracticePassage(
                  slowPairs.map((p) => p.pair),
                  topErrorKeys,
                );
                onPracticeWeakSpots(text);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Practice my weak spots</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

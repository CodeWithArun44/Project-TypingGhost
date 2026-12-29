import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { GhostMascot } from './GhostMascot';
import { calcMarkerPct, replayTimelineAt } from '../lib/ghostEngine';
import type { GhostRecording } from '../types';

interface GhostVsGhostViewProps {
  attempts: GhostRecording[];
}

export const GhostVsGhostView: React.FC<GhostVsGhostViewProps> = ({ attempts }) => {
  const [idxA, setIdxA] = useState(0);
  const [idxB, setIdxB] = useState(Math.min(1, attempts.length - 1));
  const [watching, setWatching] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finished, setFinished] = useState(false);

  const a = attempts[idxA]!;
  const b = attempts[idxB]!;

  useEffect(() => {
    if (!watching) return;
    setElapsedMs(0);
    setFinished(false);
    const start = performance.now();
    const maxDur = Math.max(a.durationMs, b.durationMs);
    let raf = 0;
    const tick = () => {
      const next = performance.now() - start;
      if (next >= maxDur) {
        setElapsedMs(maxDur);
        setFinished(true);
        setWatching(false);
        return;
      }
      setElapsedMs(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [watching, a.durationMs, b.durationMs]);

  const textA = replayTimelineAt(a.events, elapsedMs);
  const textB = replayTimelineAt(b.events, elapsedMs);
  const pctA = calcMarkerPct(textA.length, a.text.length);
  const pctB = calcMarkerPct(textB.length, b.text.length);
  const aWon = a.durationMs <= b.durationMs;

  return (
    <div className="rounded-3xl bg-white border-2 border-indigo-950/15 p-5 space-y-4 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-base">Ghost vs Ghost Spectate</h2>
        <button
          type="button"
          onClick={() => setWatching(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Watch Race</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <select value={idxA} onChange={(e) => setIdxA(Number(e.target.value))} className="rounded-xl border-2 border-violet-300 p-2 font-bold">
          {attempts.map((att, i) => (
            <option key={i} value={i}>
              Attempt A: {att.wpm} WPM ({new Date(att.recordedAt).toLocaleTimeString()})
            </option>
          ))}
        </select>
        <select value={idxB} onChange={(e) => setIdxB(Number(e.target.value))} className="rounded-xl border-2 border-rose-300 p-2 font-bold">
          {attempts.map((att, i) => (
            <option key={i} value={i}>
              Attempt B: {att.wpm} WPM ({new Date(att.recordedAt).toLocaleTimeString()})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-violet-50 border-2 border-violet-200 p-3 flex items-center gap-3">
          <GhostMascot color="#7c3aed" label="Attempt A" state={finished ? (aWon ? 'happy' : 'sad') : watching ? 'focused' : 'idle'} size={42} />
          <div className="flex-1">
            <p className="text-xs font-bold text-violet-900">Attempt A · {pctA}%</p>
            <div className="h-2.5 rounded-full bg-violet-200 mt-1 overflow-hidden">
              <div className="h-full bg-violet-600" style={{ width: `${pctA}%` }} />
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-3 flex items-center gap-3">
          <GhostMascot color="#fb7185" label="Attempt B" state={finished ? (!aWon ? 'happy' : 'sad') : watching ? 'focused' : 'idle'} size={42} />
          <div className="flex-1">
            <p className="text-xs font-bold text-rose-900">Attempt B · {pctB}%</p>
            <div className="h-2.5 rounded-full bg-rose-200 mt-1 overflow-hidden">
              <div className="h-full bg-rose-500" style={{ width: `${pctB}%` }} />
            </div>
          </div>
        </div>
      </div>

      {finished && (
        <p className="text-xs font-bold text-center text-violet-700">
          {aWon ? 'Attempt A' : 'Attempt B'} won by {Math.abs((a.durationMs - b.durationMs) / 1000).toFixed(2)}s!
        </p>
      )}
    </div>
  );
};

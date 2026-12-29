import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { GhostMascot } from './GhostMascot';
import { replayTimelineAt } from '../lib/ghostEngine';
import { generateReplayCommentary } from '../lib/replayCommentary';
import type { GhostRecording } from '../types';

interface ReplayTheaterModalProps {
  recording: GhostRecording;
  onClose: () => void;
}

export const ReplayTheaterModal: React.FC<ReplayTheaterModalProps> = ({ recording, onClose }) => {
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setElapsedMs(0);
    setDone(false);
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const next = (performance.now() - start) * speed;
      if (next >= recording.durationMs) {
        setElapsedMs(recording.durationMs);
        setDone(true);
        return;
      }
      setElapsedMs(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [recording, speed]);

  const text = replayTimelineAt(recording.events, elapsedMs);
  const recentBackspace = recording.events.some(
    (e) => e.ch === 'Backspace' && Math.abs(e.t - elapsedMs) < 250,
  );
  const commentary = generateReplayCommentary(recording.events, recording.text);

  return (
    <div className="fixed inset-0 z-50 bg-indigo-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-2xl w-full rounded-3xl bg-white border-2 border-indigo-950/20 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GhostMascot
              color="#fb7185"
              label="Ghost Replay"
              state={done ? 'happy' : recentBackspace ? 'spooked' : 'focused'}
              size={44}
            />
            <div>
              <h2 className="font-bold text-lg">Ghost Replay Theater</h2>
              <p className="text-xs text-slate-500">
                {recording.title} · {recording.wpm} WPM
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {([0.5, 1, 2] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  speed === s
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-slate-100 border-slate-300'
                }`}
              >
                {s}x
              </button>
            ))}
            <button type="button" onClick={onClose} aria-label="Close replay" className="p-1.5 text-slate-500 hover:text-indigo-950 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border-2 border-indigo-950/10 p-4 font-mono-type text-base leading-relaxed whitespace-pre-wrap min-h-[120px]">
          {text}
          {!done && <span className="inline-block w-1.5 h-5 bg-rose-500 ml-0.5 align-middle animate-pulse" />}
        </div>

        <p className="text-xs font-bold text-violet-700 bg-violet-50 border border-violet-200 rounded-xl px-3.5 py-2.5">
          {commentary}
        </p>
      </div>
    </div>
  );
};

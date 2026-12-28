import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Ghost, RotateCcw, Trophy, Zap, List } from 'lucide-react';
import { db } from './db/ghostDb';
import { PASSAGES } from './data/passages';
import { hashPassage } from './lib/hash';
import { calculateAccuracy, calculateWpm, replayTimelineAt } from './lib/ghostEngine';
import type { GhostRecording, KeyEventRecord } from './types';

export const App: React.FC = () => {
  const [selectedId, setSelectedId] = useState(PASSAGES[0]!.id);
  const [customMode, setCustomMode] = useState(false);
  const [customText, setCustomText] = useState('');
  const [showGhostsModal, setShowGhostsModal] = useState(false);
  const [allGhosts, setAllGhosts] = useState<GhostRecording[]>([]);

  const activePassage = useMemo(() => {
    if (customMode) {
      const txt = customText.trim() || 'Paste or type your own custom passage above to race.';
      return { id: 'custom', title: 'Custom Passage', category: 'quote' as const, text: txt };
    }
    return PASSAGES.find((p) => p.id === selectedId) ?? PASSAGES[0]!;
  }, [customMode, customText, selectedId]);

  const passageHash = useMemo(() => hashPassage(activePassage.text), [activePassage.text]);

  const [ghost, setGhost] = useState<GhostRecording | null>(null);
  const [typed, setTyped] = useState('');
  const [ghostTyped, setGhostTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saveChoice, setSaveChoice] = useState<'auto' | 'saved' | 'kept'>('auto');

  const eventsRef = useRef<KeyEventRecord[]>([]);
  const backspacesRef = useRef(0);
  const totalKeysRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const loadGhosts = async () => {
    const list = await db.ghosts.orderBy('recordedAt').reverse().toArray();
    setAllGhosts(list);
  };

  useEffect(() => {
    void db.ghosts.get(passageHash).then((g) => setGhost(g ?? null));
    void loadGhosts();
    resetAttempt();
  }, [passageHash]);

  const resetAttempt = () => {
    setTyped('');
    setGhostTyped('');
    setStartedAt(null);
    setElapsedMs(0);
    setFinished(false);
    setSaveChoice('auto');
    eventsRef.current = [];
    backspacesRef.current = 0;
    totalKeysRef.current = 0;
  };

  // Real-time RAF loop for both timer and ghost replay
  useEffect(() => {
    if (startedAt === null || finished) return;
    let rafId = 0;
    const tick = () => {
      const now = performance.now() - startedAt;
      setElapsedMs(now);
      if (ghost) {
        setGhostTyped(replayTimelineAt(ghost.events, now));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [startedAt, finished, ghost]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (finished) return;
    if (e.key === 'Tab' || e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
      return;
    }

    const nowPerf = performance.now();
    const start = startedAt ?? nowPerf;
    if (startedAt === null) {
      setStartedAt(start);
    }
    const offset = nowPerf - start;

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (typed.length === 0) return;
      backspacesRef.current += 1;
      totalKeysRef.current += 1;
      eventsRef.current.push({ ch: 'Backspace', t: offset });
      setTyped((prev) => prev.slice(0, -1));
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      totalKeysRef.current += 1;
      eventsRef.current.push({ ch: e.key, t: offset });
      const next = typed + e.key;
      setTyped(next);

      if (next.length >= activePassage.text.length && next === activePassage.text) {
        const finalMs = offset;
        setElapsedMs(finalMs);
        setFinished(true);
        const wpm = calculateWpm(activePassage.text.length, finalMs);
        const accuracy = calculateAccuracy(totalKeysRef.current, backspacesRef.current);

        // Default: save as new ghost if no ghost exists or if faster
        if (!ghost || finalMs < ghost.durationMs) {
          const rec: GhostRecording = {
            passageHash,
            title: activePassage.title,
            text: activePassage.text,
            events: eventsRef.current,
            durationMs: finalMs,
            wpm,
            accuracy,
            recordedAt: Date.now(),
          };
          void db.ghosts.put(rec).then(() => {
            setGhost(rec);
            setSaveChoice('saved');
            void loadGhosts();
          });
        }
      }
    }
  };

  const forceSaveNewGhost = async () => {
    const wpm = calculateWpm(activePassage.text.length, elapsedMs);
    const accuracy = calculateAccuracy(totalKeysRef.current, backspacesRef.current);
    const rec: GhostRecording = {
      passageHash,
      title: activePassage.title,
      text: activePassage.text,
      events: eventsRef.current,
      durationMs: elapsedMs,
      wpm,
      accuracy,
      recordedAt: Date.now(),
    };
    await db.ghosts.put(rec);
    setGhost(rec);
    setSaveChoice('saved');
    void loadGhosts();
  };

  const yourPct = Math.min(100, Math.round((typed.length / activePassage.text.length) * 100));
  const ghostPct = ghost
    ? Math.min(100, Math.round((ghostTyped.length / activePassage.text.length) * 100))
    : 0;

  const yourWpm = calculateWpm(typed.length, elapsedMs);
  const yourAcc = calculateAccuracy(totalKeysRef.current, backspacesRef.current);
  const beatGhost = ghost ? elapsedMs < ghost.durationMs : false;
  const diffSec = ghost ? Math.abs((elapsedMs - ghost.durationMs) / 1000).toFixed(2) : '0.00';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <header className="max-w-5xl w-full mx-auto px-5 py-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Ghost className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-none">TypingGhost</h1>
              <p className="text-[11px] text-slate-400">Race your own recorded keystrokes</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGhostsModal((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold cursor-pointer"
            >
              <List className="w-3.5 h-3.5 text-cyan-400" />
              <span>Your Ghosts ({allGhosts.length})</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-6 space-y-6">
          {/* Passage Picker */}
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Select passage"
                value={customMode ? 'custom' : selectedId}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setCustomMode(true);
                  } else {
                    setCustomMode(false);
                    setSelectedId(e.target.value);
                  }
                }}
                className="rounded-xl bg-[#111520] border border-white/15 px-3.5 py-2 text-xs font-semibold text-white"
              >
                {PASSAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.category}] {p.title}
                  </option>
                ))}
                <option value="custom">Paste your own text…</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  resetAttempt();
                  inputRef.current?.focus();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="text-xs font-semibold px-3 py-1.5 rounded-full border border-white/10 bg-[#111520]">
              {ghost ? (
                <span className="text-cyan-400">
                  Ghost ready ({ghost.wpm} WPM · {(ghost.durationMs / 1000).toFixed(2)}s) — Race!
                </span>
              ) : (
                <span className="text-amber-400">
                  No ghost yet — type this once to create one
                </span>
              )}
            </div>
          </section>

          {customMode && (
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Paste your own passage here..."
              rows={2}
              className="w-full rounded-2xl bg-[#111520] border border-white/15 p-3.5 text-sm font-mono-type text-white focus:outline-none focus:border-amber-500"
            />
          )}

          {/* Dual Progress Track */}
          <section className="rounded-2xl bg-[#111520] border border-white/10 p-4 space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-amber-400">YOU · {yourWpm} WPM</span>
                <span className="text-slate-400">{(elapsedMs / 1000).toFixed(1)}s · {yourPct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-[width] duration-75"
                  style={{ width: `${yourPct}%` }}
                />
              </div>
            </div>

            {ghost && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-cyan-400">GHOST · {ghost.wpm} WPM</span>
                  <span className="text-slate-400">{ghostPct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-[width] duration-75"
                    style={{ width: `${ghostPct}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Typing Arena */}
          <section
            onClick={() => inputRef.current?.focus()}
            className="rounded-3xl bg-[#111520] border border-white/12 p-6 sm:p-8 space-y-6 cursor-text shadow-2xl"
          >
            <input
              ref={inputRef}
              type="text"
              value={typed}
              onChange={() => {}}
              onKeyDown={handleKeyDown}
              autoFocus
              aria-label="Typing area"
              className="sr-only"
              data-testid="typing-input"
            />

            {/* Live User Line */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                You (Click here &amp; type)
              </p>
              <p className="font-mono-type text-lg sm:text-xl leading-relaxed tracking-wide">
                {activePassage.text.split('').map((ch, idx) => {
                  const userCh = typed[idx];
                  let cls = 'text-slate-500';
                  if (userCh !== undefined) {
                    cls = userCh === ch ? 'text-slate-100' : 'text-rose-400 bg-rose-500/20 rounded';
                  }
                  const isCaret = idx === typed.length && !finished;
                  return (
                    <span
                      key={idx}
                      className={`${cls} ${isCaret ? 'border-l-2 border-amber-400 animate-pulse' : ''}`}
                    >
                      {ch}
                    </span>
                  );
                })}
              </p>
            </div>

            {/* Ghost Replay Line */}
            {ghost && (
              <div className="space-y-1.5 pt-4 border-t border-white/10">
                <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
                  Ghost Replay
                </p>
                <p className="font-mono-type text-base sm:text-lg leading-relaxed tracking-wide opacity-80">
                  {activePassage.text.split('').map((ch, idx) => {
                    const gCh = ghostTyped[idx];
                    let cls = 'text-slate-600';
                    if (gCh !== undefined) {
                      cls = gCh === ch ? 'text-cyan-300' : 'text-rose-300/70';
                    }
                    const isCaret = idx === ghostTyped.length && startedAt !== null && !finished;
                    return (
                      <span
                        key={idx}
                        className={`${cls} ${isCaret ? 'border-l-2 border-cyan-400' : ''}`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </p>
              </div>
            )}
          </section>

          {/* Results Screen */}
          {finished && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-[#111520] border border-amber-500/35 p-6 space-y-4 shadow-2xl"
              data-testid="results-panel"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-6 h-6 text-amber-400" />
                  <h2 className="text-xl font-bold">
                    {!ghost || saveChoice === 'saved'
                      ? 'Ghost Recorded!'
                      : beatGhost
                        ? `You beat your ghost by ${diffSec}s!`
                        : `Your ghost won by ${diffSec}s — try again!`}
                  </h2>
                </div>
                <div className="flex gap-2">
                  {ghost && !beatGhost && saveChoice !== 'saved' && (
                    <button
                      type="button"
                      onClick={() => void forceSaveNewGhost()}
                      className="px-3.5 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-bold cursor-pointer"
                    >
                      Save as new ghost anyway
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      resetAttempt();
                      inputRef.current?.focus();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Race Again</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-black/30 p-3">
                  <p className="text-[11px] text-slate-400 uppercase">Your WPM</p>
                  <p className="text-2xl font-bold text-amber-400">{yourWpm}</p>
                </div>
                <div className="rounded-2xl bg-black/30 p-3">
                  <p className="text-[11px] text-slate-400 uppercase">Accuracy</p>
                  <p className="text-2xl font-bold text-emerald-400">{yourAcc}%</p>
                </div>
                <div className="rounded-2xl bg-black/30 p-3">
                  <p className="text-[11px] text-slate-400 uppercase">Time</p>
                  <p className="text-2xl font-bold text-white">{(elapsedMs / 1000).toFixed(2)}s</p>
                </div>
              </div>
            </motion.section>
          )}

          {/* Your Ghosts Modal */}
          {showGhostsModal && (
            <section className="rounded-3xl bg-[#111520] border border-white/15 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm uppercase tracking-wider text-cyan-400">
                  Saved Ghosts ({allGhosts.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowGhostsModal(false)}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              {allGhosts.length === 0 ? (
                <p className="text-xs text-slate-500">Complete any passage once to save your first ghost.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {allGhosts.map((g) => (
                    <div key={g.passageHash} className="rounded-xl bg-black/30 border border-white/10 p-3 flex items-center justify-between text-xs">
                      <span className="font-bold truncate">{g.title}</span>
                      <span className="text-cyan-400 font-mono-type">
                        {g.wpm} WPM · {(g.durationMs / 1000).toFixed(2)}s
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </MotionConfig>
  );
};

export default App;

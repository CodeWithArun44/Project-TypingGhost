import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Calendar, Flag, Ghost, List, RotateCcw, Trash2, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { db } from './db/ghostDb';
import { PASSAGES, getDailyPassage } from './data/passages';
import { hashPassage } from './lib/hash';
import { calcMarkerPct, calculateAccuracy, calculateWpm, replayTimelineAt } from './lib/ghostEngine';
import {
  isSoundEnabled,
  playFinishFanfare,
  playKeyTick,
  playMistakeThud,
  playOvertake,
  setSoundEnabled,
} from './lib/soundEngine';
import type { Difficulty, GhostRecording, KeyEventRecord } from './types';

const DIFFICULTIES: Array<Difficulty | 'All'> = ['All', 'Easy', 'Medium', 'Hard', 'Code'];

export const App: React.FC = () => {
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'All'>('All');
  const [selectedId, setSelectedId] = useState(PASSAGES[0]!.id);
  const [customMode, setCustomMode] = useState(false);
  const [customText, setCustomText] = useState('');
  const [showGhostsModal, setShowGhostsModal] = useState(false);
  const [allGhosts, setAllGhosts] = useState<GhostRecording[]>([]);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [confirmClearHash, setConfirmClearHash] = useState<string | null>(null);

  const dailyPassage = useMemo(() => getDailyPassage(), []);

  const filteredPassages = useMemo(
    () =>
      difficultyFilter === 'All'
        ? PASSAGES
        : PASSAGES.filter((p) => p.difficulty === difficultyFilter),
    [difficultyFilter],
  );

  const activePassage = useMemo(() => {
    if (customMode) {
      const txt = customText.trim() || 'Paste or type your own custom passage above to race.';
      return { id: 'custom', title: 'Custom Passage', category: 'quote' as const, difficulty: 'Medium' as const, text: txt };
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
  const wasAheadRef = useRef<boolean | null>(null);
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
    wasAheadRef.current = null;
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

  // Live overtake sound cue
  useEffect(() => {
    if (!ghost || startedAt === null || finished) return;
    const ahead = typed.length >= ghostTyped.length;
    if (wasAheadRef.current !== null && wasAheadRef.current !== ahead) {
      playOvertake(ahead);
    }
    wasAheadRef.current = ahead;
  }, [typed.length, ghostTyped.length, ghost, startedAt, finished]);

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
      playMistakeThud();
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      totalKeysRef.current += 1;
      eventsRef.current.push({ ch: e.key, t: offset });
      const next = typed + e.key;
      setTyped(next);

      const expected = activePassage.text[typed.length];
      if (e.key === expected) playKeyTick();
      else playMistakeThud();

      if (next.length >= activePassage.text.length && next === activePassage.text) {
        const finalMs = offset;
        setElapsedMs(finalMs);
        setFinished(true);
        const wpm = calculateWpm(activePassage.text.length, finalMs);
        const accuracy = calculateAccuracy(totalKeysRef.current, backspacesRef.current);
        const won = !ghost || finalMs < ghost.durationMs;
        playFinishFanfare(won);

        const nextHistory = [...(ghost?.wpmHistory ?? []), wpm].slice(-10);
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
            wpmHistory: nextHistory,
          };
          void db.ghosts.put(rec).then(() => {
            setGhost(rec);
            setSaveChoice('saved');
            void loadGhosts();
          });
        } else if (ghost) {
          const updated = { ...ghost, wpmHistory: nextHistory };
          void db.ghosts.put(updated).then(() => {
            setGhost(updated);
            void loadGhosts();
          });
        }
      }
    }
  };

  const forceSaveNewGhost = async () => {
    const wpm = calculateWpm(activePassage.text.length, elapsedMs);
    const accuracy = calculateAccuracy(totalKeysRef.current, backspacesRef.current);
    const nextHistory = [...(ghost?.wpmHistory ?? []), wpm].slice(-10);
    const rec: GhostRecording = {
      passageHash,
      title: activePassage.title,
      text: activePassage.text,
      events: eventsRef.current,
      durationMs: elapsedMs,
      wpm,
      accuracy,
      recordedAt: Date.now(),
      wpmHistory: nextHistory,
    };
    await db.ghosts.put(rec);
    setGhost(rec);
    setSaveChoice('saved');
    void loadGhosts();
  };

  const clearGhost = async (hash: string) => {
    await db.ghosts.delete(hash);
    if (hash === passageHash) setGhost(null);
    setConfirmClearHash(null);
    void loadGhosts();
  };

  const yourPct = calcMarkerPct(typed.length, activePassage.text.length);
  const ghostPct = ghost ? calcMarkerPct(ghostTyped.length, activePassage.text.length) : 0;

  const yourWpm = calculateWpm(typed.length, elapsedMs);
  const yourAcc = calculateAccuracy(totalKeysRef.current, backspacesRef.current);
  const beatGhost = ghost ? elapsedMs < ghost.durationMs : false;
  const diffSec = ghost ? Math.abs((elapsedMs - ghost.durationMs) / 1000).toFixed(2) : '0.00';
  const charDiff = typed.length - ghostTyped.length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <header className="max-w-5xl w-full mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
              <Ghost className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-none">TypingGhost</h1>
              <p className="text-[11px] text-slate-400">Horizontal Race Track</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                setSoundEnabled(next);
              }}
              aria-label={soundOn ? 'Mute sound effects' : 'Unmute sound effects'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400"
              data-testid="sound-toggle-btn"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
              <span>{soundOn ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGhostsModal((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              <List className="w-3.5 h-3.5 text-amber-400" />
              <span>Your Ghosts ({allGhosts.length})</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-6 space-y-5">
          {/* Daily Passage Banner */}
          <section className="rounded-2xl bg-gradient-to-r from-cyan-500/10 via-[#111520] to-amber-500/10 border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span className="font-bold uppercase tracking-wider text-cyan-400">Daily Passage:</span>
              <span className="font-semibold text-white">{dailyPassage.title}</span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px]">{dailyPassage.difficulty}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCustomMode(false);
                setSelectedId(dailyPassage.id);
                inputRef.current?.focus();
              }}
              className="text-xs font-bold text-cyan-400 hover:underline cursor-pointer"
            >
              Race Daily →
            </button>
          </section>

          {/* Difficulty Filter & Passage Picker */}
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficultyFilter(d)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                    difficultyFilter === d
                      ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                      : 'border-white/15 text-slate-300 hover:bg-white/5'
                  }`}
                >
                  {d}
                </button>
              ))}

              <select
                aria-label="Select passage"
                value={customMode ? 'custom' : selectedId}
                onChange={(e) => {
                  if (e.target.value === 'custom') setCustomMode(true);
                  else {
                    setCustomMode(false);
                    setSelectedId(e.target.value);
                  }
                }}
                className="rounded-xl bg-[#111520] border border-white/15 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {filteredPassages.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.difficulty}] {p.title}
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {ghost && startedAt !== null && !finished && (
              <div className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 border border-white/10">
                {charDiff >= 0 ? (
                  <span className="text-cyan-400">You&rsquo;re ahead by {charDiff} characters</span>
                ) : (
                  <span className="text-amber-400">Ghost is ahead by {Math.abs(charDiff)} characters</span>
                )}
              </div>
            )}
          </section>

          {customMode && (
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Paste your own passage here..."
              rows={2}
              className="w-full rounded-2xl bg-[#111520] border border-white/15 p-3.5 text-sm font-mono-type text-white focus:outline-none focus:border-cyan-400"
            />
          )}

          {/* Horizontal Race Track Lanes */}
          <section className="rounded-3xl bg-[#111520] border border-white/12 p-5 space-y-4 shadow-2xl">
            {/* YOU Lane */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-cyan-400">YOU · {yourWpm} WPM</span>
                <span className="text-slate-400">{(elapsedMs / 1000).toFixed(1)}s · {yourPct}%</span>
              </div>
              <div className="relative h-7 rounded-full bg-slate-900 border border-cyan-500/25 overflow-hidden flex items-center px-2">
                <div className="absolute inset-x-3 border-t border-dashed border-white/10" />
                <motion.div
                  animate={{ left: `calc(${yourPct}% - 12px)` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  className="relative z-10 w-5 h-5 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400/50 flex items-center justify-center text-[10px] font-black text-slate-950"
                >
                  Y
                </motion.div>
              </div>
            </div>

            {/* GHOST Lane */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-amber-400">
                  {ghost ? `GHOST · ${ghost.wpm} WPM` : 'GHOST · No recording yet'}
                </span>
                <span className="text-slate-400">{ghost ? `${ghostPct}%` : 'Type once to record'}</span>
              </div>
              <div className="relative h-7 rounded-full bg-slate-900 border border-amber-500/25 overflow-hidden flex items-center px-2">
                <div className="absolute inset-x-3 border-t border-dashed border-white/10" />
                <motion.div
                  animate={{ left: `calc(${ghostPct}% - 12px)` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  className="relative z-10 w-5 h-5 rounded-full bg-amber-400 shadow-lg shadow-amber-400/50 flex items-center justify-center text-[10px] font-black text-slate-950"
                >
                  G
                </motion.div>
              </div>
            </div>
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

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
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
                      className={`${cls} ${isCaret ? 'border-l-2 border-cyan-400 animate-pulse' : ''}`}
                    >
                      {ch}
                    </span>
                  );
                })}
              </p>
            </div>

            {ghost && (
              <div className="space-y-1.5 pt-4 border-t border-white/10">
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                  Ghost Replay
                </p>
                <p className="font-mono-type text-base sm:text-lg leading-relaxed tracking-wide opacity-85">
                  {activePassage.text.split('').map((ch, idx) => {
                    const gCh = ghostTyped[idx];
                    let cls = 'text-slate-600';
                    if (gCh !== undefined) {
                      cls = gCh === ch ? 'text-amber-300' : 'text-rose-300/70';
                    }
                    const isCaret = idx === ghostTyped.length && startedAt !== null && !finished;
                    return (
                      <span
                        key={idx}
                        className={`${cls} ${isCaret ? 'border-l-2 border-amber-400' : ''}`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </p>
              </div>
            )}
          </section>

          {/* Finish Line Results Card */}
          {finished && (
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-gradient-to-br from-[#131a28] to-[#0d111a] border border-cyan-400/40 p-6 space-y-5 shadow-2xl"
              data-testid="results-panel"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  {beatGhost || !ghost ? (
                    <Trophy className="w-6 h-6 text-cyan-400" />
                  ) : (
                    <Flag className="w-6 h-6 text-amber-400" />
                  )}
                  <h2 className="text-xl font-extrabold">
                    {!ghost || saveChoice === 'saved'
                      ? 'Finish Line · Ghost Recorded!'
                      : beatGhost
                        ? `Finish Line · You won by ${diffSec}s!`
                        : `Finish Line · Ghost won by ${diffSec}s!`}
                  </h2>
                </div>
                <div className="flex gap-2">
                  {ghost && !beatGhost && saveChoice !== 'saved' && (
                    <button
                      type="button"
                      onClick={() => void forceSaveNewGhost()}
                      className="px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Race Again</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-black/35 p-4">
                  <p className="text-[11px] text-slate-400 uppercase">Your WPM</p>
                  <p className="text-3xl font-extrabold text-cyan-400">{yourWpm}</p>
                </div>
                <div className="rounded-2xl bg-black/35 p-4">
                  <p className="text-[11px] text-slate-400 uppercase">Accuracy</p>
                  <p className="text-3xl font-extrabold text-emerald-400">{yourAcc}%</p>
                </div>
                <div className="rounded-2xl bg-black/35 p-4">
                  <p className="text-[11px] text-slate-400 uppercase">Time</p>
                  <p className="text-3xl font-extrabold text-white">{(elapsedMs / 1000).toFixed(2)}s</p>
                </div>
              </div>
            </motion.section>
          )}

          {/* Your Ghosts Modal with Sparkline & Clear */}
          {showGhostsModal && (
            <section className="rounded-3xl bg-[#111520] border border-white/15 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm uppercase tracking-wider text-amber-400">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allGhosts.map((g) => {
                    const hist = g.wpmHistory && g.wpmHistory.length > 1 ? g.wpmHistory : null;
                    const maxW = hist ? Math.max(...hist, 1) : 1;
                    const minW = hist ? Math.min(...hist) : 0;
                    const pts = hist
                      ? hist
                          .map((v, i) => {
                            const x = (i / (hist.length - 1)) * 72;
                            const y = 20 - ((v - minW) / Math.max(1, maxW - minW)) * 16;
                            return `${x.toFixed(1)},${y.toFixed(1)}`;
                          })
                          .join(' ')
                      : '';

                    return (
                      <div key={g.passageHash} className="rounded-2xl bg-black/35 border border-white/10 p-3.5 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-bold truncate">{g.title}</p>
                          <p className="text-amber-400 font-mono-type mt-0.5">
                            {g.wpm} WPM · {(g.durationMs / 1000).toFixed(2)}s
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {hist && (
                            <svg width="76" height="24" className="text-cyan-400" aria-label="WPM trend sparkline">
                              <polyline fill="none" stroke="currentColor" strokeWidth="2" points={pts} />
                            </svg>
                          )}
                          {confirmClearHash === g.passageHash ? (
                            <button
                              type="button"
                              onClick={() => void clearGhost(g.passageHash)}
                              className="px-2 py-1 rounded bg-rose-500 text-white font-bold cursor-pointer"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmClearHash(g.passageHash)}
                              aria-label="Clear this ghost"
                              className="p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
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

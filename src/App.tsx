import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Calendar, List, Play, Square, Trash2, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { db } from './db/ghostDb';
import { getDailyPassage } from './data/passages';
import { generatePassageForDifficulty, type GeneratedPassage } from './lib/passageGenerator';
import { hashPassage } from './lib/hash';
import { calcMarkerPct, calculateAccuracy, calculateWpm, replayTimelineAt } from './lib/ghostEngine';
import { pickAward } from './lib/awards';
import { GhostMascot } from './components/GhostMascot';
import { GhostIntro } from './components/GhostIntro';
import { TimeTrialView } from './components/TimeTrialView';
import { ReplayTheaterModal } from './components/ReplayTheaterModal';
import { GhostVsGhostView } from './components/GhostVsGhostView';
import { FingerprintModal } from './components/FingerprintModal';
import { WeakSpotsModal } from './components/WeakSpotsModal';
import {
  isSoundEnabled,
  playBoing,
  playCountdownBeep,
  playFinishFanfare,
  playKeyTick,
  playMistakeThud,
  playOvertake,
  playScratch,
  playWhistle,
  setSoundEnabled,
} from './lib/soundEngine';
import type { Difficulty, GhostRecording, KeyEventRecord } from './types';

const CODE_KEYWORDS = new Set([
  'def', 'return', 'for', 'in', 'if', 'elif', 'else', 'class', 'while', 'not', 'and', 'or',
  'function', 'const', 'let', 'async', 'await', 'throw', 'new', 'of', 'true', 'false',
  'public', 'private', 'int', 'boolean', 'void', 'struct', 'unsigned',
]);

function getSyntaxClass(text: string, idx: number): string {
  const ch = text[idx] ?? '';
  if (/\d/.test(ch)) return 'text-amber-300';
  if (ch === '"' || ch === "'") return 'text-emerald-300';
  if (/[a-zA-Z_]/.test(ch)) {
    let start = idx;
    while (start > 0 && /[a-zA-Z_]/.test(text[start - 1] ?? '')) start--;
    let end = idx;
    while (end < text.length && /[a-zA-Z_]/.test(text[end] ?? '')) end++;
    const word = text.slice(start, end);
    if (CODE_KEYWORDS.has(word)) return 'text-violet-400 font-semibold';
    return 'text-sky-200';
  }
  return 'text-slate-400';
}

const DIFFICULTIES: Array<Difficulty | 'All'> = ['All', 'Easy', 'Medium', 'Hard', 'Code'];
type RacePhase = 'ready' | 'countdown' | 'racing' | 'paused' | 'finished';

export const App: React.FC = () => {
  const [appMode, setAppMode] = useState<'ghost' | 'trial'>('ghost');
  const [showIntro, setShowIntro] = useState(true);
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'All'>('All');
  const [generated, setGenerated] = useState<GeneratedPassage>(() => generatePassageForDifficulty('All'));
  const [generating, setGenerating] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [customText, setCustomText] = useState('');
  const [showGhostsModal, setShowGhostsModal] = useState(false);
  const [showFingerprint, setShowFingerprint] = useState(false);
  const [showWeakSpots, setShowWeakSpots] = useState(false);
  const [replayTarget, setReplayTarget] = useState<GhostRecording | null>(null);
  const [allGhosts, setAllGhosts] = useState<GhostRecording[]>([]);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [confirmClearHash, setConfirmClearHash] = useState<string | null>(null);

  const [phase, setPhase] = useState<RacePhase>('ready');
  const [countdownLabel, setCountdownLabel] = useState<string>('3');
  const [mistakeFlash, setMistakeFlash] = useState(false);
  const [flyingEmojis, setFlyingEmojis] = useState<Array<{ id: number; emoji: string }>>([]);

  const dailyPassage = useMemo(() => getDailyPassage(), []);

  const activePassage = useMemo(() => {
    if (customMode) {
      const txt = customText.trim() || 'Paste or type your own custom passage above to race.';
      return { title: 'Custom Passage', difficulty: 'Medium' as const, text: txt, hashKey: txt };
    }
    return generated;
  }, [customMode, customText, generated]);

  const passageHash = useMemo(() => hashPassage(activePassage.hashKey), [activePassage.hashKey]);

  const [ghost, setGhost] = useState<GhostRecording | null>(null);
  const [typed, setTyped] = useState('');
  const [ghostTyped, setGhostTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);

  const eventsRef = useRef<KeyEventRecord[]>([]);
  const backspacesRef = useRef(0);
  const totalKeysRef = useRef(0);
  const streakRef = useRef(0);
  const wasAheadRef = useRef<boolean | null>(null);
  const hadComebackRef = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const spawnEmoji = (emoji: string) => {
    const id = Date.now() + Math.random();
    setFlyingEmojis((prev) => [...prev.slice(-4), { id, emoji }]);
    window.setTimeout(() => {
      setFlyingEmojis((prev) => prev.filter((e) => e.id !== id));
    }, 900);
  };

  const loadGhosts = async () => {
    const list = await db.ghosts.orderBy('recordedAt').reverse().toArray();
    setAllGhosts(list);
  };

  const resetToReady = () => {
    setPhase('ready');
    setTyped('');
    setGhostTyped('');
    setStartedAt(null);
    setElapsedMs(0);
    eventsRef.current = [];
    backspacesRef.current = 0;
    totalKeysRef.current = 0;
    streakRef.current = 0;
    wasAheadRef.current = null;
    hadComebackRef.current = false;
  };

  useEffect(() => {
    void db.ghosts.get(passageHash).then((g) => setGhost(g ?? null));
    void loadGhosts();
    resetToReady();
  }, [passageHash]);

  // 3-2-1-GO countdown
  useEffect(() => {
    if (phase !== 'countdown') return;
    const steps = ['3', '2', '1', 'GO!'];
    let idx = 0;
    setCountdownLabel(steps[0]!);
    playCountdownBeep(false);

    const timer = window.setInterval(() => {
      idx++;
      if (idx >= steps.length) {
        window.clearInterval(timer);
        setPhase('racing');
        setStartedAt(performance.now());
        window.setTimeout(() => inputRef.current?.focus(), 20);
        return;
      }
      setCountdownLabel(steps[idx]!);
      playCountdownBeep(steps[idx] === 'GO!');
    }, 650);

    return () => window.clearInterval(timer);
  }, [phase]);

  // Real-time RAF loop
  useEffect(() => {
    if (phase !== 'racing' || startedAt === null) return;
    let rafId = 0;
    const tick = () => {
      const now = performance.now() - startedAt;
      setElapsedMs(now);
      if (ghost) setGhostTyped(replayTimelineAt(ghost.events, now));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, startedAt, ghost]);

  // Overtake tracker
  useEffect(() => {
    if (!ghost || phase !== 'racing') return;
    const ahead = typed.length >= ghostTyped.length;
    if (!ahead) hadComebackRef.current = true;
    if (wasAheadRef.current !== null && wasAheadRef.current !== ahead) {
      playOvertake(ahead);
      if (ahead) spawnEmoji('🚀');
    }
    wasAheadRef.current = ahead;
  }, [typed.length, ghostTyped.length, ghost, phase]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase === 'paused') {
      // Resume if user keeps typing after misclicking Stop
      setStartedAt(performance.now() - elapsedMs);
      setPhase('racing');
    } else if (phase !== 'racing') {
      e.preventDefault();
      return;
    }

    if (e.key === 'Tab' || e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
      return;
    }

    const nowPerf = performance.now();
    const start = startedAt ?? nowPerf;
    const offset = nowPerf - start;

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (typed.length === 0) return;
      backspacesRef.current += 1;
      totalKeysRef.current += 1;
      streakRef.current = 0;
      eventsRef.current.push({ ch: 'Backspace', t: offset });
      setTyped((prev) => prev.slice(0, -1));
      playMistakeThud();
      return;
    }

    const typedChar = e.key === 'Enter' ? '\n' : e.key;
    if (typedChar.length === 1) {
      e.preventDefault();
      totalKeysRef.current += 1;
      eventsRef.current.push({ ch: typedChar, t: offset });
      const next = typed + typedChar;
      setTyped(next);

      const expected = activePassage.text[typed.length];
      if (typedChar === expected) {
        playKeyTick();
        streakRef.current += 1;
        if (streakRef.current > 0 && streakRef.current % 10 === 0) {
          spawnEmoji(['🔥', '⚡', '✨'][streakRef.current % 3]!);
        }
      } else {
        playMistakeThud();
        streakRef.current = 0;
        setMistakeFlash(true);
        spawnEmoji('💥');
        window.setTimeout(() => setMistakeFlash(false), 350);
      }

      if (next.length >= activePassage.text.length && next === activePassage.text) {
        const finalMs = offset;
        setElapsedMs(finalMs);
        setPhase('finished');
        const wpm = calculateWpm(activePassage.text.length, finalMs);
        const accuracy = calculateAccuracy(totalKeysRef.current, backspacesRef.current);
        const won = !ghost || finalMs < ghost.durationMs;
        playFinishFanfare(won);

        const nextHistory = [...(ghost?.wpmHistory ?? []), wpm].slice(-10);
        const curRec: GhostRecording = {
          passageHash,
          title: activePassage.title,
          text: activePassage.text,
          events: eventsRef.current,
          durationMs: finalMs,
          wpm,
          accuracy,
          recordedAt: Date.now(),
        };
        const nextAttempts = [...(ghost?.attempts ?? (ghost ? [ghost] : [])), curRec].slice(-10);
        if (!ghost || finalMs < ghost.durationMs) {
          const rec: GhostRecording = {
            ...curRec,
            wpmHistory: nextHistory,
            attempts: nextAttempts,
          };
          void db.ghosts.put(rec).then(() => {
            setGhost(rec);
            void loadGhosts();
          });
        } else if (ghost) {
          const updated = { ...ghost, wpmHistory: nextHistory, attempts: nextAttempts };
          void db.ghosts.put(updated).then(() => {
            setGhost(updated);
            void loadGhosts();
          });
        }
      }
    }
  };

  const yourPct = calcMarkerPct(typed.length, activePassage.text.length);
  const ghostPct = ghost ? calcMarkerPct(ghostTyped.length, activePassage.text.length) : 0;
  const yourWpm = calculateWpm(typed.length, elapsedMs);
  const yourAcc = calculateAccuracy(totalKeysRef.current, backspacesRef.current);
  const beatGhost = ghost ? elapsedMs < ghost.durationMs : true;
  const diffSecNum = ghost ? Math.abs((elapsedMs - ghost.durationMs) / 1000) : 0;
  const award = pickAward({
    won: beatGhost,
    diffSec: diffSecNum,
    accuracy: yourAcc,
    wpm: yourWpm,
    hadComeback: hadComebackRef.current,
  });

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <AnimatePresence>
          {showIntro && <GhostIntro onDone={() => setShowIntro(false)} />}
        </AnimatePresence>
        {replayTarget && (
          <ReplayTheaterModal recording={replayTarget} onClose={() => setReplayTarget(null)} />
        )}
        {showFingerprint && (
          <FingerprintModal
            timelines={allGhosts.flatMap((g) =>
              g.attempts && g.attempts.length > 0 ? g.attempts.map((a) => a.events) : [g.events],
            )}
            onClose={() => setShowFingerprint(false)}
          />
        )}
        {showWeakSpots && (
          <WeakSpotsModal
            timelines={allGhosts.flatMap((g) =>
              g.attempts && g.attempts.length > 0 ? g.attempts.map((a) => a.events) : [g.events],
            )}
            onPracticeWeakSpots={(text) => {
              setAppMode('ghost');
              setCustomMode(false);
              setGenerated({
                title: 'Weak Spots Practice',
                difficulty: 'Medium',
                text,
                hashKey: text,
              });
            }}
            onClose={() => setShowWeakSpots(false)}
          />
        )}

        {/* Header */}
        <header className="max-w-5xl w-full mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-indigo-950/10">
          <div className="flex items-center gap-2.5">
            <GhostMascot color="#a78bfa" label="TypingGhost" size={38} />
            <div>
              <h1 className="font-bold text-xl tracking-tight text-indigo-950 leading-none">TypingGhost</h1>
              <p className="text-[11px] font-semibold text-violet-700">Ghost Party Typing Race</p>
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-indigo-950/15 text-xs font-bold cursor-pointer"
              data-testid="sound-toggle-btn"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5 text-violet-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
              <span>{soundOn ? 'Sound On' : 'Muted'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowFingerprint(true)}
              className="px-3 py-1.5 rounded-xl bg-white border-2 border-indigo-950/15 text-xs font-bold cursor-pointer"
            >
              Fingerprint
            </button>
            <button
              type="button"
              onClick={() => setShowWeakSpots(true)}
              className="px-3 py-1.5 rounded-xl bg-white border-2 border-indigo-950/15 text-xs font-bold cursor-pointer"
            >
              Weak Spots
            </button>
            <button
              type="button"
              onClick={() => setShowGhostsModal((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-indigo-950/15 text-xs font-bold cursor-pointer"
            >
              <List className="w-3.5 h-3.5 text-orange-500" />
              <span>Your Ghosts ({allGhosts.length})</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-5 space-y-5">
          {/* Mode Selector: Race Your Ghost vs Time Trial */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAppMode('ghost')}
              className={`text-left rounded-2xl p-4 border-2 transition cursor-pointer ${
                appMode === 'ghost'
                  ? 'bg-violet-600 text-white border-violet-600 shadow-md'
                  : 'bg-white border-indigo-950/10 text-indigo-950 hover:border-violet-400'
              }`}
            >
              <p className="font-bold text-sm">Race Your Ghost</p>
              <p className={`text-xs mt-0.5 ${appMode === 'ghost' ? 'text-violet-100' : 'text-slate-500'}`}>
                Race a recording of your past self
              </p>
            </button>
            <button
              type="button"
              onClick={() => setAppMode('trial')}
              className={`text-left rounded-2xl p-4 border-2 transition cursor-pointer ${
                appMode === 'trial'
                  ? 'bg-violet-600 text-white border-violet-600 shadow-md'
                  : 'bg-white border-indigo-950/10 text-indigo-950 hover:border-violet-400'
              }`}
            >
              <p className="font-bold text-sm">Time Trial (2 Min)</p>
              <p className={`text-xs mt-0.5 ${appMode === 'trial' ? 'text-violet-100' : 'text-slate-500'}`}>
                2-minute speed test — how fast can you type?
              </p>
            </button>
          </section>

          {appMode === 'trial' ? (
            <TimeTrialView />
          ) : (
            <>
              {/* Daily Passage + Soundboard */}
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border-2 border-indigo-950/10 p-3.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-4 h-4 text-violet-600" />
              <span className="font-bold text-violet-700">Daily:</span>
              <span className="font-bold">{dailyPassage.title}</span>
              <button
                type="button"
                onClick={() => {
                  setCustomMode(false);
                  setGenerated({
                    title: dailyPassage.title,
                    difficulty: dailyPassage.difficulty,
                    text: dailyPassage.text,
                    hashKey: dailyPassage.text,
                  });
                }}
                className="text-violet-600 font-bold underline ml-1 cursor-pointer"
              >
                Load
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span className="text-slate-500 mr-1">Soundboard:</span>
              <button type="button" onClick={playWhistle} className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 hover:bg-sky-200 cursor-pointer">
                Whistle
              </button>
              <button type="button" onClick={playBoing} className="px-2.5 py-1 rounded-lg bg-lime-100 text-lime-900 hover:bg-lime-200 cursor-pointer">
                Boing!
              </button>
              <button type="button" onClick={playScratch} className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-900 hover:bg-rose-200 cursor-pointer">
                Scratch
              </button>
            </div>
          </section>

          {/* Difficulty Chips (selecting or re-clicking generates a fresh passage) */}
          <section className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setCustomMode(false);
                    setDifficultyFilter(d);
                    setGenerating(true);
                    window.setTimeout(() => {
                      const next = generatePassageForDifficulty(d);
                    if (import.meta.env.DEV) {
                      console.log('[TypingGhost] Generated:', next.difficulty, next.text.slice(0, 50));
                    }
                    setGenerated(next);
                      setGenerating(false);
                    }, 220);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border-2 transition cursor-pointer ${
                    !customMode && difficultyFilter === d
                      ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                      : 'bg-white border-indigo-950/15 text-indigo-950 hover:border-violet-400'
                  }`}
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCustomMode((c) => !c)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border-2 transition cursor-pointer ${
                  customMode
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white border-indigo-950/15 text-indigo-950 hover:border-violet-400'
                }`}
              >
                Custom Text
              </button>
              {activePassage.language && (
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                  {activePassage.language}
                </span>
              )}
            </div>

            {(phase === 'racing' || phase === 'paused') && (
              <button
                type="button"
                onClick={() => setPhase('paused')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold cursor-pointer"
                data-testid="stop-race-btn"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop</span>
              </button>
            )}
          </section>

          {customMode && (
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Paste your own passage here..."
              rows={2}
              className="w-full rounded-2xl bg-white border-2 border-indigo-950/15 p-3 text-sm font-mono-type"
            />
          )}

          {/* Mascot Party Arena */}
          <section className="relative rounded-3xl bg-white border-2 border-indigo-950/15 p-5 space-y-4 shadow-md overflow-hidden">
            {/* Flying Emoji Reactions */}
            <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-3 z-20">
              {flyingEmojis.map((fe) => (
                <motion.span
                  key={fe.id}
                  initial={{ opacity: 0, y: 10, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 0], y: -28, scale: 1.3 }}
                  transition={{ duration: 0.85 }}
                  className="text-2xl"
                >
                  {fe.emoji}
                </motion.span>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-violet-50 border-2 border-violet-200 p-3 flex items-center gap-3">
                <GhostMascot
                  color="#7c3aed"
                  label="You"
                  state={
                    mistakeFlash
                      ? 'spooked'
                      : phase === 'finished'
                        ? beatGhost
                          ? 'happy'
                          : 'sad'
                        : phase === 'racing'
                          ? 'focused'
                          : 'idle'
                  }
                  size={46}
                />
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-bold text-violet-900">
                    <span>YOU · {yourWpm} WPM</span>
                    <span>{yourPct}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-violet-200 mt-1.5 overflow-hidden">
                    <div className="h-full bg-violet-600 transition-[width] duration-75" style={{ width: `${yourPct}%` }} />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-3 flex items-center gap-3">
                <GhostMascot
                  color="#fb7185"
                  label="Ghost"
                  state={
                    phase === 'finished'
                      ? beatGhost
                        ? 'sad'
                        : 'happy'
                      : phase === 'racing'
                        ? 'focused'
                        : 'idle'
                  }
                  size={46}
                />
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-bold text-rose-900">
                    <span>{ghost ? `GHOST · ${ghost.wpm} WPM` : 'GHOST · Waiting'}</span>
                    <span>{ghost ? `${ghostPct}%` : '0%'}</span>
                  </div>
                  <div className="h-3 rounded-full bg-rose-200 mt-1.5 overflow-hidden">
                    <div className="h-full bg-rose-500 transition-[width] duration-75" style={{ width: `${ghostPct}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {ghost && phase === 'racing' && (
              <div className="text-center text-xs font-bold">
                {typed.length >= ghostTyped.length ? (
                  <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-800">
                    You&rsquo;re ahead by {typed.length - ghostTyped.length} characters!
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800">
                    Ghost is ahead by {ghostTyped.length - typed.length} characters!
                  </span>
                )}
              </div>
            )}

            {/* Stop Confirmation Banner */}
            {phase === 'paused' && (
              <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-rose-900">Stop this race? Progress won&rsquo;t be saved.</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStartedAt(performance.now() - elapsedMs);
                      setPhase('racing');
                      inputRef.current?.focus();
                    }}
                    className="px-3 py-1 rounded-lg bg-white border border-rose-300 font-bold cursor-pointer"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={resetToReady}
                    className="px-3 py-1 rounded-lg bg-rose-500 text-white font-bold cursor-pointer"
                  >
                    Confirm Stop
                  </button>
                </div>
              </div>
            )}

            {/* Typing Area or Ready / Countdown Overlay */}
            <div
              onClick={() => {
                if (phase === 'racing') inputRef.current?.focus();
              }}
              className={`relative rounded-2xl border-2 p-5 min-h-[140px] ${
                activePassage.difficulty === 'Code'
                  ? 'bg-[#0f172a] border-slate-700 text-slate-100'
                  : 'bg-amber-50/70 border-indigo-950/10'
              }`}
            >
              <input
                ref={inputRef}
                type="text"
                value={typed}
                onChange={() => {}}
                onKeyDown={handleKeyDown}
                aria-label="Typing area"
                className="sr-only"
                data-testid="typing-input"
              />

              {generating ? (
                <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
                  <GhostMascot color="#a78bfa" label="Generating" size={44} />
                  <p className="text-xs font-bold text-violet-700">Generating a new one for you…</p>
                </div>
              ) : (
                phase === 'ready' && (
                  <div className="flex flex-col items-center justify-center py-5 gap-3 text-center">
                    <p className="text-sm font-bold text-indigo-950">Get Ready! ({activePassage.title})</p>
                    <p className="font-mono-type text-xs text-slate-600 max-w-xl line-clamp-2 whitespace-pre-wrap">
                      {activePassage.text}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPhase('countdown')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm shadow-lg cursor-pointer"
                      data-testid="start-race-btn"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start Race</span>
                    </button>
                  </div>
                )
              )}

              {phase === 'countdown' && (
                <div className="flex items-center justify-center py-8" data-testid="countdown-overlay">
                  <motion.span
                    key={countdownLabel}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1.15, opacity: 1 }}
                    className="text-5xl font-extrabold text-violet-600"
                  >
                    {countdownLabel}
                  </motion.span>
                </div>
              )}

              {(phase === 'racing' || phase === 'paused' || phase === 'finished') && (
                <div className="space-y-4">
                  <p className="font-mono-type text-base sm:text-lg leading-relaxed whitespace-pre-wrap">
                    {activePassage.text.split('').map((ch, idx) => {
                      const isCode = activePassage.difficulty === 'Code';
                      const userCh = typed[idx];
                      let cls = isCode ? getSyntaxClass(activePassage.text, idx) : 'text-slate-400';
                      if (userCh !== undefined) {
                        cls =
                          userCh === ch
                            ? isCode
                              ? 'text-emerald-300 font-medium'
                              : 'text-indigo-950 font-medium'
                            : 'text-rose-500 bg-rose-500/20 rounded';
                      }
                      const isCaret = idx === typed.length && phase === 'racing';
                      return (
                        <span key={idx} className={`${cls} ${isCaret ? 'border-l-2 border-cyan-400 animate-pulse' : ''}`}>
                          {ch}
                        </span>
                      );
                    })}
                  </p>
                  {ghost && (
                    <p className="font-mono-type text-sm text-orange-600/80 border-t border-indigo-950/10 pt-2">
                      Ghost: {ghostTyped || '...'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Comedic Awards Ceremony */}
          {phase === 'finished' && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white border-2 border-violet-400 p-6 space-y-4 shadow-xl"
              data-testid="results-panel"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <GhostMascot color="#7c3aed" label="Award" state={beatGhost ? 'happy' : 'sad'} size={48} />
                  <div>
                    <h2 className="text-xl font-extrabold text-indigo-950 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      <span>Award: {award.title}</span>
                    </h2>
                    <p className="text-xs font-semibold text-violet-700">{award.subtitle}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {ghost && (
                    <button
                      type="button"
                      onClick={() => setReplayTarget(ghost)}
                      className="px-3.5 py-2 rounded-xl bg-rose-100 text-rose-900 text-xs font-bold cursor-pointer"
                    >
                      Watch Replay
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!customMode) {
                        setGenerated(generatePassageForDifficulty(difficultyFilter));
                      }
                      setPhase('countdown');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Race Again</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-violet-50 p-3">
                  <p className="text-[11px] font-bold text-violet-700 uppercase">WPM</p>
                  <p className="text-2xl font-extrabold text-indigo-950">{yourWpm}</p>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-3">
                  <p className="text-[11px] font-bold text-emerald-700 uppercase">Accuracy</p>
                  <p className="text-2xl font-extrabold text-indigo-950">{yourAcc}%</p>
                </div>
                <div className="rounded-2xl bg-amber-50 p-3">
                  <p className="text-[11px] font-bold text-amber-700 uppercase">Time</p>
                  <p className="text-2xl font-extrabold text-indigo-950">{(elapsedMs / 1000).toFixed(2)}s</p>
                </div>
              </div>
            </motion.section>
          )}

          {ghost?.attempts && ghost.attempts.length >= 2 && (
            <GhostVsGhostView attempts={ghost.attempts} />
          )}

          {/* Your Ghosts Modal */}
          {showGhostsModal && (
            <section className="rounded-3xl bg-white border-2 border-indigo-950/15 p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm uppercase text-violet-700">Saved Ghosts ({allGhosts.length})</h2>
                <button type="button" onClick={() => setShowGhostsModal(false)} className="text-xs font-bold text-slate-500 cursor-pointer">
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {allGhosts.map((g) => (
                  <div key={g.passageHash} className="rounded-xl bg-amber-50 border border-indigo-950/10 p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold">{g.title}</p>
                      <p className="text-orange-600 font-mono-type">{g.wpm} WPM · {(g.durationMs / 1000).toFixed(2)}s</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReplayTarget(g)}
                        className="px-2 py-1 rounded bg-violet-100 text-violet-800 font-bold cursor-pointer"
                      >
                        Watch
                      </button>
                      {confirmClearHash === g.passageHash ? (
                        <button
                          type="button"
                          onClick={() => {
                            void db.ghosts.delete(g.passageHash).then(() => {
                              if (g.passageHash === passageHash) setGhost(null);
                              setConfirmClearHash(null);
                              void loadGhosts();
                            });
                          }}
                          className="px-2 py-1 rounded bg-rose-500 text-white font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button type="button" onClick={() => setConfirmClearHash(g.passageHash)} className="p-1 text-slate-500 hover:text-rose-500 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
            </>
          )}
        </main>
      </div>
    </MotionConfig>
  );
};

export default App;

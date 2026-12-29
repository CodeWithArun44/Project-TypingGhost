import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Play, Square, Trophy, Zap } from 'lucide-react';
import { db } from '../db/ghostDb';
import { calcRawWpm, calcTimeTrialWpm, generateWordBatch } from '../lib/wordStream';
import {
  playCountdownBeep,
  playFinishFanfare,
  playKeyTick,
  playMistakeThud,
  playWhistle,
} from '../lib/soundEngine';
import type { TimeTrialResult } from '../types';

const TRIAL_DURATION_MS = 120_000;
type TrialPhase = 'ready' | 'countdown' | 'racing' | 'paused' | 'finished';

export const TimeTrialView: React.FC = () => {
  const [phase, setPhase] = useState<TrialPhase>('ready');
  const [countdownLabel, setCountdownLabel] = useState('3');
  const [words, setWords] = useState<string[]>(() => generateWordBatch(60));
  const [wordIdx, setWordIdx] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [remainingMs, setRemainingMs] = useState(TRIAL_DURATION_MS);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [history, setHistory] = useState<TimeTrialResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const correctCharsRef = useRef(0);
  const totalCharsRef = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const loadHistory = async () => {
    const list = await db.timeTrials.orderBy('recordedAt').reverse().limit(10).toArray();
    setHistory(list);
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const resetTrial = () => {
    setPhase('ready');
    setWords(generateWordBatch(60));
    setWordIdx(0);
    setCurrentInput('');
    setRemainingMs(TRIAL_DURATION_MS);
    setStartedAt(null);
    correctCharsRef.current = 0;
    totalCharsRef.current = 0;
  };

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
        playWhistle();
        window.setTimeout(() => inputRef.current?.focus(), 20);
        return;
      }
      setCountdownLabel(steps[idx]!);
      playCountdownBeep(steps[idx] === 'GO!');
    }, 650);
    return () => window.clearInterval(timer);
  }, [phase]);

  // 2-minute countdown timer
  useEffect(() => {
    if (phase !== 'racing' || startedAt === null) return;
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const rem = Math.max(0, TRIAL_DURATION_MS - elapsed);
      setRemainingMs(rem);
      if (rem <= 0) {
        window.clearInterval(timer);
        setPhase('finished');
        playWhistle();
        playFinishFanfare(true);
        const wpm = calcTimeTrialWpm(correctCharsRef.current, TRIAL_DURATION_MS);
        const rawWpm = calcRawWpm(totalCharsRef.current, TRIAL_DURATION_MS);
        const accuracy =
          totalCharsRef.current > 0
            ? Math.round((correctCharsRef.current / totalCharsRef.current) * 100)
            : 100;
        const entry: TimeTrialResult = {
          id: `tt-${Date.now()}`,
          wpm,
          rawWpm,
          accuracy,
          correctChars: correctCharsRef.current,
          totalChars: totalCharsRef.current,
          recordedAt: Date.now(),
        };
        void db.timeTrials.put(entry).then(() => void loadHistory());
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase, startedAt]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phase !== 'racing') return;
    const val = e.target.value;
    const target = words[wordIdx] ?? '';

    if (val.endsWith(' ')) {
      const trimmed = val.trim();
      totalCharsRef.current += trimmed.length + 1;
      if (trimmed === target) {
        correctCharsRef.current += target.length + 1;
        playKeyTick();
      } else {
        playMistakeThud();
      }
      setCurrentInput('');
      setWordIdx((i) => {
        const next = i + 1;
        if (next >= words.length - 15) {
          setWords((prev) => [...prev, ...generateWordBatch(40)]);
        }
        return next;
      });
      return;
    }

    setCurrentInput(val);
    const lastIdx = val.length - 1;
    if (lastIdx >= 0) {
      if (val[lastIdx] === target[lastIdx]) playKeyTick();
      else playMistakeThud();
    }
  };

  const elapsedMs = TRIAL_DURATION_MS - remainingMs;
  const liveWpm = calcTimeTrialWpm(correctCharsRef.current, Math.max(1000, elapsedMs));
  const rawWpm = calcRawWpm(totalCharsRef.current, Math.max(1000, elapsedMs));
  const accuracy =
    totalCharsRef.current > 0
      ? Math.round((correctCharsRef.current / totalCharsRef.current) * 100)
      : 100;

  const mins = Math.floor(remainingMs / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000)
    .toString()
    .padStart(2, '0');
  const bestWpm = history.length > 0 ? Math.max(...history.map((h) => h.wpm)) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border-2 border-indigo-950/15 p-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-2xl font-extrabold text-violet-700 font-mono-type">
            <Clock className="w-6 h-6" />
            <span>
              {mins}:{secs}
            </span>
          </div>
          <div className="text-xs font-bold text-slate-600">
            Live WPM: <span className="text-lg text-indigo-950">{liveWpm}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer"
          >
            Time Trial History ({history.length})
          </button>
          {phase === 'racing' && (
            <button
              type="button"
              onClick={() => setPhase('paused')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-bold cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {phase === 'paused' && (
        <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-3 flex items-center justify-between text-xs">
          <span className="font-bold text-rose-900">Stop Time Trial? Progress won&rsquo;t be saved.</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setPhase('racing');
                inputRef.current?.focus();
              }}
              className="px-3 py-1 rounded-lg bg-white border border-rose-300 font-bold cursor-pointer"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={resetTrial}
              className="px-3 py-1 rounded-lg bg-rose-500 text-white font-bold cursor-pointer"
            >
              Confirm Stop
            </button>
          </div>
        </div>
      )}

      <div
        onClick={() => {
          if (phase === 'racing') inputRef.current?.focus();
        }}
        className="rounded-3xl bg-white border-2 border-indigo-950/15 p-6 min-h-[170px] shadow-md"
      >
        {phase === 'ready' && (
          <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
            <p className="text-sm font-bold text-indigo-950">2-Minute Free Typing Speed Test</p>
            <button
              type="button"
              onClick={() => setPhase('countdown')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-violet-600 text-white font-bold text-sm shadow-lg cursor-pointer"
              data-testid="tt-start-btn"
            >
              <Play className="w-4 h-4" />
              <span>Start 2-Min Trial</span>
            </button>
          </div>
        )}

        {phase === 'countdown' && (
          <div className="flex items-center justify-center py-8">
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

        {(phase === 'racing' || phase === 'paused') && (
          <div className="space-y-4">
            <div className="font-mono-type text-xl leading-relaxed flex flex-wrap gap-x-2.5 gap-y-1">
              {words.slice(wordIdx, wordIdx + 18).map((w, i) => (
                <span
                  key={`${wordIdx + i}`}
                  className={
                    i === 0
                      ? 'px-2 py-0.5 rounded-lg bg-violet-100 text-violet-900 font-bold underline decoration-violet-500'
                      : 'text-slate-500'
                  }
                >
                  {w}
                </span>
              ))}
            </div>
            <input
              ref={inputRef}
              type="text"
              value={currentInput}
              onChange={handleChange}
              placeholder="Type the highlighted word and press Space..."
              className="w-full rounded-xl bg-amber-50 border-2 border-violet-300 px-4 py-2.5 font-mono-type text-base focus:outline-none focus:border-violet-600"
              data-testid="tt-input"
            />
          </div>
        )}

        {phase === 'finished' && (
          <div className="space-y-4" data-testid="tt-results">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>Time Trial Complete!</span>
              </h2>
              <button
                type="button"
                onClick={resetTrial}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-violet-50 p-3">
                <p className="text-[11px] font-bold text-violet-700 uppercase">WPM</p>
                <p className="text-2xl font-extrabold">{liveWpm}</p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-3">
                <p className="text-[11px] font-bold text-amber-700 uppercase">Raw WPM</p>
                <p className="text-2xl font-extrabold">{rawWpm}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3">
                <p className="text-[11px] font-bold text-emerald-700 uppercase">Accuracy</p>
                <p className="text-2xl font-extrabold">{accuracy}%</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {showHistory && (
        <div className="rounded-3xl bg-white border-2 border-indigo-950/15 p-5 space-y-3 shadow-md">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm uppercase text-violet-700">
              Time Trial History · Personal Best: {bestWpm} WPM
            </h3>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="text-xs font-bold text-slate-500 cursor-pointer"
            >
              Close
            </button>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">Complete a 2-minute Time Trial to record your first score.</p>
          ) : (
            <div className="space-y-1.5 text-xs">
              {history.map((h) => (
                <div key={h.id} className="flex justify-between rounded-xl bg-amber-50 px-3 py-2 font-mono-type">
                  <span>{new Date(h.recordedAt).toLocaleDateString()}</span>
                  <span className="font-bold text-violet-700">
                    {h.wpm} WPM · {h.accuracy}% acc
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

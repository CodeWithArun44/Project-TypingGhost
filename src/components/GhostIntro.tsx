import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GhostMascot } from './GhostMascot';
import { playBoo, playMechClack } from '../lib/soundEngine';

interface GhostIntroProps {
  onDone: () => void;
}

const TITLE = 'TypingGhost';

export const GhostIntro: React.FC<GhostIntroProps> = ({ onDone }) => {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [count, setCount] = useState(reduced ? TITLE.length : 0);
  const [booVisible, setBooVisible] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      const t = window.setTimeout(onDone, 600);
      return () => window.clearTimeout(t);
    }
    if (count < TITLE.length) {
      const t = window.setTimeout(() => {
        playMechClack();
        setCount((c) => c + 1);
      }, 95);
      return () => window.clearTimeout(t);
    }
    setBooVisible(true);
    playBoo();
    const doneT = window.setTimeout(onDone, 1400);
    return () => window.clearTimeout(doneT);
  }, [count, onDone, reduced]);

  useEffect(() => {
    const onKey = () => onDone();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.3 }}
      onClick={onDone}
      className="fixed inset-0 z-50 bg-[#fffbeb] flex flex-col items-center justify-center gap-4 cursor-pointer select-none"
      data-testid="ghost-intro"
    >
      <div className="flex items-center gap-3">
        <span className="font-mono-type text-4xl sm:text-6xl font-bold text-indigo-950 tracking-tight">
          {TITLE.slice(0, count)}
          {count < TITLE.length && (
            <span className="inline-block w-1 h-10 bg-violet-600 ml-1 align-middle animate-pulse" />
          )}
        </span>
        {booVisible && (
          <motion.div
            initial={reduced ? false : { scale: 0, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 14 }}
          >
            <GhostMascot color="#a78bfa" label="Boo!" size={56} />
          </motion.div>
        )}
      </div>
      <p className="text-sm font-semibold text-violet-700">Ghost Party Typing Race</p>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDone();
        }}
        className="absolute bottom-6 right-6 text-xs font-bold text-indigo-900/70 hover:text-indigo-950 underline"
      >
        Skip
      </button>
    </motion.div>
  );
};

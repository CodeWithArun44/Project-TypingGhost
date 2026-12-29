import React from 'react';
import { motion } from 'framer-motion';

export type MascotState = 'idle' | 'focused' | 'happy' | 'spooked' | 'sad';

interface GhostMascotProps {
  color: string;
  label: string;
  state?: MascotState;
  mistake?: boolean;
  size?: number;
}

export const GhostMascot: React.FC<GhostMascotProps> = ({
  color,
  label,
  state,
  mistake = false,
  size = 56,
}) => {
  const effectiveState: MascotState = state ?? (mistake ? 'spooked' : 'idle');

  const anim =
    effectiveState === 'spooked'
      ? { x: [-3, 3, -2, 0], y: [0, -6, 0] }
      : effectiveState === 'happy'
        ? { y: [0, -8, 0], scale: [1, 1.08, 1] }
        : effectiveState === 'focused'
          ? { x: [0, 3, 0], y: [0, -2, 0] }
          : effectiveState === 'sad'
            ? { y: [0, 2, 0], rotate: [-2, 2, -2] }
            : { y: [0, -4, 0] };

  return (
    <motion.div
      animate={anim}
      transition={{ duration: effectiveState === 'spooked' ? 0.35 : 2, repeat: Infinity }}
      className="inline-flex flex-col items-center select-none"
      aria-label={`${label} (${effectiveState})`}
      data-mascot-state={effectiveState}
    >
      <svg width={size} height={size} viewBox="0 0 64 64">
        <path
          d="M14 52V28a18 18 0 0 1 36 0v24l-7-5-5 5-6-5-6 5-5-5-7 5z"
          fill={color}
          stroke="#1e1b4b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {effectiveState === 'happy' && (
          <>
            <path d="M21 26 Q25 22 29 26" fill="none" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M35 26 Q39 22 43 26" fill="none" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M26 34 Q32 42 38 34" fill="#fb7185" stroke="#1e1b4b" strokeWidth="2.5" />
          </>
        )}
        {effectiveState === 'spooked' && (
          <>
            <circle cx="25" cy="26" r="4.5" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2" />
            <circle cx="39" cy="26" r="4.5" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2" />
            <circle cx="25" cy="26" r="1.8" fill="#1e1b4b" />
            <circle cx="39" cy="26" r="1.8" fill="#1e1b4b" />
            <ellipse cx="32" cy="38" rx="4" ry="5" fill="#1e1b4b" />
          </>
        )}
        {effectiveState === 'focused' && (
          <>
            <line x1="21" y1="25" x2="29" y2="27" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <line x1="43" y1="25" x2="35" y2="27" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
            <line x1="27" y1="36" x2="37" y2="36" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {effectiveState === 'sad' && (
          <>
            <circle cx="25" cy="28" r="3" fill="#1e1b4b" />
            <circle cx="39" cy="28" r="3" fill="#1e1b4b" />
            <path d="M27 39 Q32 34 37 39" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {effectiveState === 'idle' && (
          <>
            <circle cx="25" cy="27" r="3.2" fill="#1e1b4b" />
            <circle cx="39" cy="27" r="3.2" fill="#1e1b4b" />
            <path d="M27 35 Q32 39 37 35" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
      </svg>
    </motion.div>
  );
};

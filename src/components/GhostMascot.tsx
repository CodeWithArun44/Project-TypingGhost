import React from 'react';
import { motion } from 'framer-motion';

interface GhostMascotProps {
  color: string;
  label: string;
  mistake?: boolean;
  size?: number;
}

export const GhostMascot: React.FC<GhostMascotProps> = ({
  color,
  label,
  mistake = false,
  size = 56,
}) => {
  return (
    <motion.div
      animate={{ y: [0, -5, 0], rotate: mistake ? [-6, 6, 0] : [0, 2, -2, 0] }}
      transition={{ duration: mistake ? 0.35 : 2.2, repeat: Infinity }}
      className="inline-flex flex-col items-center gap-1 select-none"
      aria-label={label}
    >
      <svg width={size} height={size} viewBox="0 0 64 64">
        <path
          d="M14 52V28a18 18 0 0 1 36 0v24l-7-5-5 5-6-5-6 5-5-5-7 5z"
          fill={color}
          stroke="#1e1b4b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="25" cy="27" r="3.5" fill="#1e1b4b" />
        <circle cx="39" cy="27" r="3.5" fill="#1e1b4b" />
        {mistake ? (
          <path d="M27 36 Q32 42 37 36" fill="#fb7185" stroke="#1e1b4b" strokeWidth="2.5" />
        ) : (
          <path d="M27 35 Q32 39 37 35" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </svg>
    </motion.div>
  );
};

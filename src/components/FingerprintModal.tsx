import React from 'react';
import { Download, X } from 'lucide-react';
import {
  computeRhythmSignature,
  describeRhythmSignature,
} from '../lib/typingAnalytics';
import type { KeyEventRecord } from '../types';

interface FingerprintModalProps {
  timelines: KeyEventRecord[][];
  onClose: () => void;
}

export const FingerprintModal: React.FC<FingerprintModalProps> = ({ timelines, onClose }) => {
  const sig = computeRhythmSignature(timelines);
  const lines = describeRhythmSignature(sig);
  const ready = timelines.length >= 3;

  const nodeCount = 24;
  const baseRadius = Math.max(45, Math.min(75, 95 - sig.avgIntervalMs / 10));
  const jagged = Math.min(28, sig.varianceMs / 4);

  const exportPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 600, 600);
    ctx.fillStyle = '#7c3aed';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('TypingGhost · DNA Fingerprint', 40, 60);
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const r = baseRadius * 2 + ((i % 2 === 0 ? 1 : -1) * jagged);
      const x = 300 + Math.cos(angle) * r;
      const y = 310 + Math.sin(angle) * r;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#7c3aed' : '#fb7185';
      ctx.fill();
    }
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'typingghost-fingerprint.png';
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-indigo-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-3xl bg-white border-2 border-indigo-950/20 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">Your Typing DNA Fingerprint</h2>
          <button type="button" onClick={onClose} aria-label="Close fingerprint" className="p-1 text-slate-500 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!ready ? (
          <p className="text-sm font-semibold text-violet-700 py-8 text-center">
            Keep typing to reveal your fingerprint — {3 - timelines.length} more attempt(s) needed.
          </p>
        ) : (
          <>
            <div className="flex justify-center py-2">
              <svg width="220" height="220" viewBox="0 0 220 220" aria-label="Typing DNA ring">
                {Array.from({ length: nodeCount }).map((_, i) => {
                  const angle = (i / nodeCount) * Math.PI * 2;
                  const r = baseRadius + (i % 2 === 0 ? jagged * 0.5 : -jagged * 0.5);
                  const cx = 110 + Math.cos(angle) * r;
                  const cy = 110 + Math.sin(angle) * r;
                  return (
                    <circle
                      key={i}
                      cx={cx}
                      cy={cy}
                      r={4 + (sig.correctionRatePct % 4)}
                      fill={i % 2 === 0 ? '#7c3aed' : '#fb7185'}
                      opacity={0.85}
                    />
                  );
                })}
              </svg>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono-type">
              <div className="rounded-xl bg-violet-50 p-2.5">Avg interval: <strong>{sig.avgIntervalMs}ms</strong></div>
              <div className="rounded-xl bg-rose-50 p-2.5">Variance: <strong>{sig.varianceMs}ms</strong></div>
              <div className="rounded-xl bg-amber-50 p-2.5">Punct pause: <strong>{sig.punctPauseMs}ms</strong></div>
              <div className="rounded-xl bg-emerald-50 p-2.5">Corrections: <strong>{sig.correctionRatePct}%</strong></div>
            </div>
            <ul className="text-xs text-slate-700 space-y-1">
              {lines.map((l, i) => (
                <li key={i}>• {l}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={exportPng}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download your fingerprint</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

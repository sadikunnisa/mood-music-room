import { useEffect, useRef, useState } from 'react';

const BAR_COUNT = 28;

// The one signature visual this app can actually own: as you type, your
// words visibly become rhythm — a live equalizer that reacts to typing
// activity and glows in your current mood's color. No mood app does this
// (they show a static badge); no music app does this (nothing to visualize
// before a track exists); this only makes sense for an app that turns
// journaling into music.
export default function TypingWaveform({ pulseSignal, color }) {
  const [heights, setHeights] = useState(() => new Array(BAR_COUNT).fill(6));
  const activityRef = useRef(0);
  const rafRef = useRef(null);

  // Every keystroke gives the waveform a small burst of "energy" that decays
  // over time — so it visibly spikes while you're actively typing and settles
  // into a calm idle shimmer when you pause, rather than looping the same
  // canned animation regardless of what you're doing.
  useEffect(() => {
    if (pulseSignal > 0) activityRef.current = Math.min(1, activityRef.current + 0.35);
  }, [pulseSignal]);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      frame++;
      activityRef.current = Math.max(0, activityRef.current - 0.012);
      const energy = activityRef.current;
      if (frame % 3 === 0) {
        setHeights((prev) =>
          prev.map((_, i) => {
            const base = 5 + Math.sin(frame / 14 + i * 0.6) * 3;
            // This is presentation-only noise; use a deterministic value instead
            // of a security-sensitive pseudorandom generator.
            const noise = (Math.sin(frame * 12.9898 + i * 78.233) * 43758.5453) % 1;
            const spike = energy * (10 + Math.sin(frame / 5 + i) * 14 * Math.abs(noise));
            return Math.max(4, Math.min(38, base + spike));
          })
        );
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '3px',
        height: '40px', padding: '0 4px',
      }}
    >
      {heights.map((h, i) => (
        <div
          key={i}
          style={{
            width: '3px', height: `${h}px`, borderRadius: '2px',
            background: color || 'var(--focused, #b657ff)',
            opacity: 0.35 + (h / 38) * 0.65,
            transition: 'height 0.12s ease, background 0.6s ease',
          }}
        />
      ))}
    </div>
  );
}
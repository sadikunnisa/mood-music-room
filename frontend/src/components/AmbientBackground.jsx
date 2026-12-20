import { useMoodSession } from '../context/MoodSessionContext.jsx';
import { MOOD_META } from '../utils/moodDetection.js';

// Minimal by design: one large, softly-blurred glow rather than a cluttered
// scene of blobs, icons, and textures. The color itself shifts to match the
// current mood (a calm violet when nothing is detected yet), so the beauty
// comes from a clean, considered gradient rather than busy decoration.
export default function AmbientBackground() {
  const { mood } = useMoodSession();
  const color = mood ? MOOD_META[mood]?.color : '#8b7bff';

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden', background: 'var(--bg, #0f0f13)' }}>
      <style>{`
        @keyframes auroraDrift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-3%, 3%) scale(1.06); }
        }
      `}</style>
      <div
        style={{
          position: 'absolute', width: '60vw', height: '60vw', top: '-10%', right: '-10%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          opacity: 0.32,
          filter: 'blur(80px)',
          animation: 'auroraDrift 40s ease-in-out infinite',
          transition: 'background 1.2s ease',
        }}
      />
      <div
        style={{
          position: 'absolute', width: '50vw', height: '50vw', bottom: '-10%', left: '-10%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          opacity: 0.20,
          filter: 'blur(90px)',
          animation: 'auroraDrift 48s ease-in-out infinite reverse',
          transition: 'background 1.2s ease',
        }}
      />
    </div>
  );
}
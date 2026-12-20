import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useMoodSession } from '../context/MoodSessionContext.jsx';
import { MOOD_META } from '../utils/moodDetection.js';
import NavBar from '../components/NavBar.jsx';
import TypingWaveform from '../components/TypingWaveform.jsx';
import VoiceInput from '../components/VoiceInput.jsx';
import styles from './JournalPage.module.css';

export default function JournalPage() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const { text, mood, aiLoading, handleTextChange, handleKeyDown, handleClear } = useMoodSession();
  const [pulseSignal, setPulseSignal] = useState(0);

  useEffect(() => {
    if (!isLoggedIn) navigate('/');
  }, [isLoggedIn, navigate]);

  const meta = (mood && MOOD_META[mood]) || null;

  const onJournalKeyDown = (e) => {
    handleKeyDown(e);
    setPulseSignal((s) => s + 1);
  };

  return (
    <div className={`${styles.page} ${styles.pageJournal}`}>
      <NavBar active="journal" />

      <main className={styles.main} style={{ display: 'block', maxWidth: '760px', margin: '0 auto', width: '100%' }}>
        <div className={styles.journalHeader} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '56px', height: '56px', borderRadius: '50%', flexShrink: 0,
              background: meta ? meta.color : 'var(--focused)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.7rem', boxShadow: '0 4px 0 rgba(0,0,0,0.3)',
              animation: 'gentleBounce 2.4s ease-in-out infinite',
            }}
          >
            {meta ? meta.emoji : '🎧'}
          </div>
          <div>
            <h2 className={styles.prompt}>What's on your mind?</h2>
            <p className={styles.hint}>
              {text.length < 10
                ? 'Type or tap Speak — mood detection begins after a few sentences.'
                : aiLoading
                ? '🤖 AI is reading between the lines...'
                : text.length + ' characters · mood updates as you write'}
            </p>
          </div>
        </div>

        <div style={{ position: 'relative' }}>
          <textarea
            className={styles.journal}
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
            onKeyDown={onJournalKeyDown}
            placeholder="Write freely here. No one reads this — only the rhythm of your words matters..."
            spellCheck={false}
            autoFocus
            style={{ paddingBottom: '52px' }}
          />
          <div
            style={{
              position: 'absolute', bottom: '10px', left: '12px', right: '12px',
              pointerEvents: 'none',
            }}
          >
            <TypingWaveform pulseSignal={pulseSignal} color={meta ? meta.color : undefined} />
          </div>
        </div>

        <VoiceInput />

        <div className={styles.journalActions}>
          <button type="button" className={styles.clearBtn} onClick={handleClear}>Clear</button>
          <span className={styles.wordCount}>{text.trim() ? text.trim().split(/\s+/).length : 0} words</span>
        </div>

        {meta && (
          <button
            onClick={() => navigate('/insights')}
            onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(4px)'; e.currentTarget.style.boxShadow = '0 0 0 rgba(0,0,0,0.3)'; }}
            onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 0 rgba(0,0,0,0.3)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 0 rgba(0,0,0,0.3)'; }}
            style={{
              marginTop: '18px', width: '100%', padding: '16px 20px', borderRadius: '18px', border: 'none',
              background: meta.color, color: '#1a1a24', cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 700, textAlign: 'left',
              fontFamily: 'var(--font-display, inherit)', boxShadow: '0 4px 0 rgba(0,0,0,0.3)',
              transition: 'transform 0.08s ease, box-shadow 0.08s ease',
            }}
          >
            <span>
              {meta.emoji} Detected: {meta.label} — view full insights &amp; playlist
            </span>
            <span style={{ fontSize: '1.3rem' }}>→</span>
          </button>
        )}
      </main>
    </div>
  );
}